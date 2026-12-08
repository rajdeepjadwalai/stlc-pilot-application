import { test, expect } from '@playwright/test'

/**
 * KAN-11: Validate the STLC Pilot defect-management application's search and filtering capabilities
 * Regression Test Suite
 *
 * Requirements Coverage:
 * - REQ-001: Search by Defect Title
 * - REQ-002: Case-Insensitive Search
 * - REQ-003: Search by Defect ID
 * - REQ-004: Filter by Open Status
 * - REQ-005: Filter by In Progress Status
 * - REQ-006: Filter by Resolved Status
 * - REQ-007: Show All Defects
 * - REQ-008: Clear Filters Functionality
 * - REQ-009: Empty Search Results Handling
 * - REQ-010: Cross-Browser Compatibility
 */

test.describe('KAN-11: Search and Filtering Capabilities', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Verify the page loaded successfully
    await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()
  })

  // ========================================
  // TC-001: Search by Defect Title [REQ-001] [P1]
  // ========================================
  test('TC-001: Search for "checkout" returns defect titled "Incorrect total on checkout"', async ({ page }) => {
    // AC1: Entering "checkout" in Search returns the defect titled "Incorrect total on checkout"
    await page.getByLabel('Search defects').fill('checkout')

    // AC2: Search results display immediately
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // AC3: Partial matches are returned
    // Verify the search is working (the full title contains "checkout")
    await expect(page.getByText('DEF-001')).toBeVisible()
  })

  // ========================================
  // TC-002: Case-Insensitive Search - Uppercase [REQ-002] [P1]
  // ========================================
  test('TC-002: Searching "CHECKOUT" returns same results as "checkout"', async ({ page }) => {
    // Search with uppercase
    await page.getByLabel('Search defects').fill('CHECKOUT')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Clear and search with lowercase for comparison
    await page.getByLabel('Search defects').clear()
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  // ========================================
  // TC-003: Case-Insensitive Search - Mixed Case [REQ-002] [P1]
  // ========================================
  test('TC-003: Searching "ChEcKoUt" returns same results as "checkout"', async ({ page }) => {
    // AC2: Mixed-case queries match lowercase and uppercase content
    await page.getByLabel('Search defects').fill('ChEcKoUt')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  // ========================================
  // TC-004: Search by Defect ID [REQ-003] [P0]
  // ========================================
  test('TC-004: Searching "DEF-001" returns only defect DEF-001', async ({ page }) => {
    // AC1: Entering "DEF-001" in Search returns only defect DEF-001
    await page.getByLabel('Search defects').fill('DEF-001')

    // AC2: Search by ID is exact match
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // AC3: Other defects are not visible (verify DEF-002 is hidden)
    await expect(page.getByText('DEF-002')).not.toBeVisible()
  })

  // ========================================
  // TC-005: Search by Invalid Defect ID [REQ-003] [P0]
  // ========================================
  test('TC-005: Searching for invalid ID returns no results', async ({ page }) => {
    // AC3: Invalid IDs return no results
    await page.getByLabel('Search defects').fill('DEF-999')

    // Verify empty state message appears
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()
  })

  // ========================================
  // TC-006: Filter by Open Status [REQ-004] [P1]
  // ========================================
  test('TC-006: Selecting "Open" displays only open defects', async ({ page }) => {
    // AC1: Selecting "Open" displays only defects with status = Open
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify open defects are visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()

    // AC2: Defects with other statuses are hidden (DEF-003 is Resolved)
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-007: Filter by In Progress Status [REQ-005] [P1]
  // ========================================
  test('TC-007: Selecting "In Progress" displays only in-progress defects', async ({ page }) => {
    // AC1: Selecting "In Progress" displays only defects with status = In Progress
    await page.getByLabel('Filter status').selectOption('In Progress')

    // Verify in-progress defect is visible (DEF-002)
    await expect(page.getByText('DEF-002')).toBeVisible()

    // AC2: Defects with other statuses are hidden
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-008: Filter by Resolved Status [REQ-006] [P2]
  // ========================================
  test('TC-008: Selecting "Resolved" displays only resolved defects', async ({ page }) => {
    // AC1: Selecting "Resolved" displays only defects with status = Resolved
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Verify resolved defect is visible (DEF-003)
    await expect(page.getByText('DEF-003')).toBeVisible()

    // AC2: Defects with other statuses are hidden
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
  })

  // ========================================
  // TC-009: Show All Defects [REQ-007] [P1]
  // ========================================
  test('TC-009: Selecting "All" displays all defects regardless of status', async ({ page }) => {
    // First apply a filter
    await page.getByLabel('Filter status').selectOption('Open')
    await expect(page.getByText('DEF-003')).not.toBeVisible()

    // AC1: Selecting "All" displays defects with any status
    await page.getByLabel('Filter status').selectOption('All')

    // AC2: All defects are now visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-010: Clear Filters - Search Reset [REQ-008] [P1]
  // ========================================
  test('TC-010: Clear filters button resets search input to empty', async ({ page }) => {
    // Apply search filter
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // AC1: Clicking "Clear filters" button resets search input to empty
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify search input is empty
    await expect(page.getByLabel('Search defects')).toHaveValue('')

    // AC3: All defects are displayed after clearing filters
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-011: Clear Filters - Status Reset [REQ-008] [P1]
  // ========================================
  test('TC-011: Clear filters button sets status filter to "All"', async ({ page }) => {
    // Apply status filter
    await page.getByLabel('Filter status').selectOption('Open')
    await expect(page.getByText('DEF-003')).not.toBeVisible()

    // AC2: Clicking "Clear filters" button sets status to "All"
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify all defects are visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-012: Clear Filters - Combined Reset [REQ-008] [P1]
  // ========================================
  test('TC-012: Clear filters resets both search and status filters simultaneously', async ({ page }) => {
    // Apply both search and status filters
    await page.getByLabel('Search defects').fill('checkout')
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify filtered state
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // AC1-AC3: Clear all filters
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify search input is empty
    await expect(page.getByLabel('Search defects')).toHaveValue('')

    // Verify all defects are displayed
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-013: Empty Search Results [REQ-009] [P2]
  // ========================================
  test('TC-013: Unmatched search displays "No defects match the selected filters"', async ({ page }) => {
    // AC1: When search/filter returns zero results, display message
    await page.getByLabel('Search defects').fill('nonexistentdefect123')

    // AC2: Message is user-friendly and clearly visible
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()

    // AC3: Empty state does not show defect table entries
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-014: Search and Filter Combination [REQ-004, REQ-001] [P1]
  // ========================================
  test('TC-014: Search and status filter work together correctly', async ({ page }) => {
    // AC3: Filter persists during search operations (from REQ-004)

    // Apply status filter
    await page.getByLabel('Filter status').selectOption('Open')

    // Then apply search
    await page.getByLabel('Search defects').fill('checkout')

    // Verify both filters are active
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Verify resolved defect is still hidden (status filter active)
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-015: Clear Filters Button Accessibility [REQ-008] [P1]
  // ========================================
  test('TC-015: Clear filters button is accessible and visible', async ({ page }) => {
    // AC4: Clear filters button is accessible and visible
    const clearButton = page.getByRole('button', { name: 'Clear filters' })

    await expect(clearButton).toBeVisible()
    await expect(clearButton).toBeEnabled()

    // Verify button is clickable
    await clearButton.click()

    // Verify it performs the clear action
    await expect(page.getByLabel('Search defects')).toHaveValue('')
  })

  // ========================================
  // TC-016: Cross-Browser Compatibility - Chromium [REQ-010] [P1]
  // ========================================
  test('TC-016: Search and filter features work in Chromium', async ({ page, browserName }) => {
    // This test runs on Chromium by default via playwright.config.js projects
    test.skip(browserName !== 'chromium', 'Chromium-specific test')

    // AC1: All search and filter features work in Chromium
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    await page.getByLabel('Filter status').selectOption('Open')
    await expect(page.getByText('DEF-001')).toBeVisible()

    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.getByLabel('Search defects')).toHaveValue('')
  })

  // ========================================
  // TC-017: Cross-Browser Compatibility - Firefox [REQ-010] [P1]
  // ========================================
  test('TC-017: Search and filter features work in Firefox', async ({ page, browserName }) => {
    // AC2: All search and filter features work in Firefox
    test.skip(browserName !== 'firefox', 'Firefox-specific test')

    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    await page.getByLabel('Filter status').selectOption('Resolved')
    await expect(page.getByText('DEF-003')).toBeVisible()

    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.getByText('DEF-001')).toBeVisible()
  })

  // ========================================
  // TC-018: Cross-Browser Compatibility - WebKit [REQ-010] [P1]
  // ========================================
  test('TC-018: Search and filter features work in WebKit', async ({ page, browserName }) => {
    // AC3: All search and filter features work in WebKit
    test.skip(browserName !== 'webkit', 'WebKit-specific test')

    await page.getByLabel('Search defects').fill('DEF-002')
    await expect(page.getByText('DEF-002')).toBeVisible()

    await page.getByLabel('Filter status').selectOption('In Progress')
    await expect(page.getByText('DEF-002')).toBeVisible()

    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-019: Empty Search with Filter Active [REQ-009, REQ-004] [P2]
  // ========================================
  test('TC-019: Empty search results while status filter is active', async ({ page }) => {
    // Apply status filter
    await page.getByLabel('Filter status').selectOption('Open')

    // Search for something that doesn't exist in Open defects
    await page.getByLabel('Search defects').fill('nonexistentdefect')

    // Verify empty state message
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()

    // Verify no defects are shown
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-020: Rapid Filter Changes [REQ-004, REQ-005, REQ-006] [P2]
  // ========================================
  test('TC-020: Rapid status filter changes handle state correctly', async ({ page }) => {
    // Test state management with rapid filter toggling
    await page.getByLabel('Filter status').selectOption('Open')
    await expect(page.getByText('DEF-001')).toBeVisible()

    await page.getByLabel('Filter status').selectOption('In Progress')
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-001')).not.toBeVisible()

    await page.getByLabel('Filter status').selectOption('Resolved')
    await expect(page.getByText('DEF-003')).toBeVisible()
    await expect(page.getByText('DEF-001')).not.toBeVisible()

    await page.getByLabel('Filter status').selectOption('All')
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })
})
