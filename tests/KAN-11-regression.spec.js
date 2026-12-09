import { test, expect } from '@playwright/test'

test.describe('KAN-11: Search and Filtering Capabilities', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('TC-KAN11-001: Search defect by partial title match "checkout" [REQ-001]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('checkout')

    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  test('TC-KAN11-002: Search is case-insensitive (CHECKOUT) [REQ-002]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('CHECKOUT')

    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  test('TC-KAN11-003: Search is case-insensitive (mixed case) [REQ-002]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('ChEcKoUt')

    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  test('TC-KAN11-004: Search by exact defect ID returns single result [REQ-003] [P0]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('DEF-001')

    // Verify DEF-001 is visible
    await expect(page.getByText('DEF-001')).toBeVisible()

    // Verify other defects are not visible (filtered out)
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  test('TC-KAN11-005: Search by non-existent ID shows empty state [REQ-003]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('DEF-9999')

    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()
  })

  test('TC-KAN11-006: Filter by Open status shows only open defects [REQ-004]', async ({ page }) => {
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify at least one Open status defect is visible
    // Assuming DEF-001 and DEF-002 are Open status (adjust based on actual test data)
    const openDefects = page.locator('[data-status="Open"]')
    await expect(openDefects.first()).toBeVisible()

    // Verify resolved defects are not visible
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  test('TC-KAN11-007: Filter by In Progress status [REQ-005]', async ({ page }) => {
    await page.getByLabel('Filter status').selectOption('In Progress')

    // Verify In Progress defects are visible
    const inProgressDefects = page.locator('[data-status="In Progress"]')
    await expect(inProgressDefects.first()).toBeVisible()
  })

  test('TC-KAN11-008: Filter by Resolved status [REQ-006]', async ({ page }) => {
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Verify DEF-003 (Resolved) is visible
    await expect(page.getByText('DEF-003')).toBeVisible()

    // Verify Open defects are not visible
    await expect(page.getByText('DEF-001')).not.toBeVisible()
  })

  test('TC-KAN11-009: Filter by All status displays all defects [REQ-007]', async ({ page }) => {
    // First apply a filter
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Then select All
    await page.getByLabel('Filter status').selectOption('All')

    // Verify all defects are visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-KAN11-010: Clear filters resets search and status [REQ-008]', async ({ page }) => {
    // Apply search filter
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Apply status filter
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Click Clear filters
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify search field is cleared
    await expect(page.getByLabel('Search defects')).toHaveValue('')

    // Verify all defects are visible again
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-KAN11-012: Empty search shows appropriate message [REQ-009]', async ({ page }) => {
    await page.getByLabel('Search defects').fill('xyzabc123notfound')

    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()
  })
})
