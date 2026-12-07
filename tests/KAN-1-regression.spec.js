import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test.describe('KAN-1: Defect Management Regression', () => {
  test('TC-001: Application loads and displays heading [REQ-001]', async ({ page }) => {
    await expect(page).toHaveTitle(/STLC/i)
    await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()
  })

  test('TC-002: Pre-seeded defects are visible [REQ-002]', async ({ page }) => {
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-005: Create defect with success feedback [REQ-004, REQ-005]', async ({ page }) => {
    await page.getByLabel('Defect title').fill('[KAN-1] Test defect')
    await page.getByLabel('Defect priority').selectOption('Critical')
    await page.getByLabel('Defect assignee').fill('Tester')
    await page.getByRole('button', { name: 'Create defect' }).click()
    
    await expect(page.getByRole('status')).toContainText('Defect created successfully')
    await expect(page.getByText('[KAN-1] Test defect')).toBeVisible()
  })

  test('TC-007: Search by title [REQ-006]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  test('TC-009: Search by ID [REQ-007]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('DEF-001')
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
  })

  test('TC-011: Filter by status [REQ-008]', async ({ page }) => {
    await page.getByLabel('Filter status').selectOption('Resolved')
    await expect(page.getByText('DEF-003')).toBeVisible()
    await expect(page.getByText('DEF-001')).not.toBeVisible()
  })

  test('TC-013: Clear filters [REQ-009]', async ({ page }) => {
    await page.getByLabel('Filter status').selectOption('Resolved')
    await page.getByRole('button', { name: 'Clear filters' }).click()
    
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-015: Empty state handling [REQ-010]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('nonexistent-xyz-123')
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()
  })

  test('TC-017: No accessibility violations [REQ-011]', async ({ page }) => {
    const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
    const serious = results.violations.filter(v => ['serious', 'critical'].includes(v.impact))
    expect(serious).toEqual([])
  })

  test('TC-020: Cross-browser compatibility [REQ-012]', async ({ page, browserName }) => {
    console.log(`Testing in: ${browserName}`)
    await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()
    await expect(page.getByText('DEF-001')).toBeVisible()
  })
})
