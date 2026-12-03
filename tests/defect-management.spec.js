import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('displays the defect dashboard and initial metrics', async ({ page }) => {
  await expect(page).toHaveTitle(/STLC/i)
  await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Recent defects' })).toBeVisible()
  await expect(page.getByText('DEF-001')).toBeVisible()
  await expect(page.getByText('DEF-002')).toBeVisible()
  await expect(page.getByText('DEF-003')).toBeVisible()
})

test('creates a defect and updates the dashboard', async ({ page }) => {
  await page.getByLabel('Defect title').fill('Payment receipt is missing')
  await page.getByLabel('Defect priority').selectOption('Critical')
  await page.getByLabel('Defect assignee').fill('Neha')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toContainText('Defect created successfully')
  await expect(page.getByText('Payment receipt is missing')).toBeVisible()
  await expect(page.getByText('Neha')).toBeVisible()
})

test('filters defects by status and clears the filters', async ({ page }) => {
  await page.getByLabel('Filter status').selectOption('Resolved')
  await expect(page.getByText('DEF-003')).toBeVisible()
  await expect(page.getByText('DEF-001')).not.toBeVisible()

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByText('DEF-001')).toBeVisible()
  await expect(page.getByText('DEF-002')).toBeVisible()
})

test('searches defects by title', async ({ page }) => {
  await page.getByLabel('Search defects').fill('checkout')
  await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  await expect(page.getByText('Login button not visible on mobile')).not.toBeVisible()
})

test('shows an empty state for unmatched search text', async ({ page }) => {
  await page.getByLabel('Search defects').fill('not-a-real-defect')
  await expect(page.getByText('No defects match the selected filters.')).toBeVisible()
})

test('does not contain serious accessibility violations', async ({ page }) => {
  const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
  expect(results.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact))).toEqual([])
})
