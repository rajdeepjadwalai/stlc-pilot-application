import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test.describe('Search and Filter Functionality [KAN-11]', () => {
  test('TC-KAN11-001: Search defect by keyword "checkout" (lowercase) [REQ-001] [REQ-002]', async ({ page }) => {
    // Enter lowercase search term
    await page.getByLabel('Search defects').fill('checkout')

    // Verify defect with "checkout" in title is visible
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Verify other defects without "checkout" are not visible
    await expect(page.getByText('Login button not visible on mobile')).not.toBeVisible()
  })

  test('TC-KAN11-002: Search defect by keyword "CHECKOUT" (uppercase) [REQ-002]', async ({ page }) => {
    // Enter uppercase search term
    await page.getByLabel('Search defects').fill('CHECKOUT')

    // Verify case-insensitive search returns same results
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  test('TC-KAN11-003: Search defect by keyword "ChEcKoUt" (mixed case) [REQ-002]', async ({ page }) => {
    // Enter mixed case search term
    await page.getByLabel('Search defects').fill('ChEcKoUt')

    // Verify case-insensitive search returns same results
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  test('TC-KAN11-004: Search defect by ID "DEF-001" (exact match) [REQ-003]', async ({ page }) => {
    // Search by defect ID
    await page.getByLabel('Search defects').fill('DEF-001')

    // Verify exactly one defect with that ID is visible
    await expect(page.getByText('DEF-001')).toBeVisible()

    // Verify other defects are not visible
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  test('TC-KAN11-005: Search non-existent defect ID [REQ-003] [REQ-009]', async ({ page }) => {
    // Search for non-existent defect ID
    await page.getByLabel('Search defects').fill('DEF-999999')

    // Verify empty state message is displayed
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()

    // Verify no defects are visible
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  test('TC-KAN11-006: Filter defects by "Open" status [REQ-004]', async ({ page }) => {
    // Apply "Open" status filter
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify only Open defects are visible
    await expect(page.getByText('DEF-001')).toBeVisible() // Open status

    // Verify defects with other statuses are not visible
    await expect(page.getByText('DEF-002')).not.toBeVisible() // In Progress
    await expect(page.getByText('DEF-003')).not.toBeVisible() // Resolved
  })

  test('TC-KAN11-007: Filter defects by "In Progress" status [REQ-005]', async ({ page }) => {
    // Apply "In Progress" status filter
    await page.getByLabel('Filter status').selectOption('In Progress')

    // Verify only In Progress defects are visible
    await expect(page.getByText('DEF-002')).toBeVisible() // In Progress status

    // Verify defects with other statuses are not visible
    await expect(page.getByText('DEF-001')).not.toBeVisible() // Open
    await expect(page.getByText('DEF-003')).not.toBeVisible() // Resolved
  })

  test('TC-KAN11-008: Filter defects by "Resolved" status [REQ-006]', async ({ page }) => {
    // Apply "Resolved" status filter
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Verify only Resolved defects are visible
    await expect(page.getByText('DEF-003')).toBeVisible() // Resolved status

    // Verify defects with other statuses are not visible
    await expect(page.getByText('DEF-001')).not.toBeVisible() // Open
    await expect(page.getByText('DEF-002')).not.toBeVisible() // In Progress
  })

  test('TC-KAN11-009: Show all defects with "All" filter [REQ-007]', async ({ page }) => {
    // First apply a specific status filter
    await page.getByLabel('Filter status').selectOption('Open')
    await expect(page.getByText('DEF-002')).not.toBeVisible()

    // Now select "All" to show all defects
    await page.getByLabel('Filter status').selectOption('All')

    // Verify all defects are now visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-KAN11-010: Clear filters button resets search and status [REQ-008]', async ({ page }) => {
    // Apply search term
    await page.getByLabel('Search defects').fill('checkout')

    // Apply status filter
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify filtered state
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Click Clear filters button
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify search field is cleared
    await expect(page.getByLabel('Search defects')).toHaveValue('')

    // Verify all defects are visible again
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-KAN11-011: Clear filters from search-only state [REQ-008]', async ({ page }) => {
    // Apply only search term (no status filter change)
    await page.getByLabel('Search defects').fill('mobile')

    // Verify search results
    await expect(page.getByText('Login button not visible on mobile')).toBeVisible()

    // Click Clear filters button
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify search field is cleared
    await expect(page.getByLabel('Search defects')).toHaveValue('')

    // Verify all defects are visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  test('TC-KAN11-012: Empty state for unmatched search [REQ-009]', async ({ page }) => {
    // Enter search term that matches no defects
    await page.getByLabel('Search defects').fill('NONEXISTENT_DEFECT_XYZ123')

    // Verify empty state message is displayed
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()

    // Verify no defects are visible
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  test('TC-KAN11-013: Search persists when changing status filter [REQ-004] [REQ-005] [REQ-006]', async ({ page }) => {
    // Enter search term
    await page.getByLabel('Search defects').fill('checkout')

    // Verify search results
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Change status filter to "In Progress"
    await page.getByLabel('Filter status').selectOption('In Progress')

    // Verify search term persists in input field
    await expect(page.getByLabel('Search defects')).toHaveValue('checkout')

    // Verify only defects matching both search AND filter are shown
    // DEF-002 has "checkout" in title and "In Progress" status
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // DEF-001 should not be visible (doesn't have "checkout" or is Open status)
    await expect(page.getByText('Login button not visible on mobile')).not.toBeVisible()
  })
})

test.describe('Cross-Browser Compatibility [KAN-11]', () => {
  test('TC-KAN11-014/015/016: Search and filter work across all browsers [REQ-010]', async ({ page, browserName }) => {
    // Test basic search functionality
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Clear search
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Test status filter functionality
    await page.getByLabel('Filter status').selectOption('Resolved')
    await expect(page.getByText('DEF-003')).toBeVisible()
    await expect(page.getByText('DEF-001')).not.toBeVisible()

    // Reset filter
    await page.getByLabel('Filter status').selectOption('All')
    await expect(page.getByText('DEF-001')).toBeVisible()

    // Log browser name for verification
    console.log(`Cross-browser test passed in: ${browserName}`)
  })
})
