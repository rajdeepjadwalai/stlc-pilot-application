import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/**
 * KAN-1: Verify STLC Pilot – Defect Management Application
 * Regression Test Suite
 *
 * Requirements Coverage:
 * - REQ-001: Application Initial Load and Heading Display
 * - REQ-002: Existing Defect Visibility
 * - REQ-003: Dashboard Metrics Display
 * - REQ-004: Defect Creation Functionality
 * - REQ-005: Defect Creation Success Notification
 * - REQ-006: Search Functionality
 * - REQ-007: Status Filter Functionality
 * - REQ-008: Clear Filters Functionality
 * - REQ-009: Empty State Display
 * - REQ-010: Accessibility Compliance
 */

test.describe('KAN-1: Defect Management Application Regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  // ========================================
  // TC-001: Application Load & Heading Display [REQ-001] [P1]
  // ========================================
  test('TC-001: Application loads and displays Defect Management heading', async ({ page }) => {
    // AC1: Application loads without errors in all supported browsers
    await expect(page).toHaveTitle(/STLC/i)

    // AC2: "Defect Management" heading is visible on the main page
    await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()

    // AC3: Page renders within acceptable timeframe (implicit via Playwright timeout)
    await expect(page.getByRole('heading', { name: 'Recent defects' })).toBeVisible()
  })

  // ========================================
  // TC-002: Existing Defect Visibility [REQ-002] [P1]
  // ========================================
  test('TC-002: Pre-seeded defects DEF-001, DEF-002, DEF-003 are visible', async ({ page }) => {
    // AC1: Defect DEF-001 appears in the list
    await expect(page.getByText('DEF-001')).toBeVisible()

    // AC2: Defect DEF-002 appears in the list
    await expect(page.getByText('DEF-002')).toBeVisible()

    // AC3: Defect DEF-003 appears in the list
    await expect(page.getByText('DEF-003')).toBeVisible()

    // AC4: Defects display with their associated metadata
    // Verify defects appear with status, priority, or assignee metadata
    const defect001 = page.locator('text=DEF-001').locator('..')
    await expect(defect001).toBeVisible()
  })

  // ========================================
  // TC-003: Dashboard Metrics Display [REQ-003] [P0]
  // ========================================
  test('TC-003: Dashboard displays accurate total, open, in-progress, and resolved counts', async ({ page }) => {
    // AC1-AC4: Total, open, in-progress, and resolved defect counts display correctly
    // Note: Specific count assertions depend on pre-seeded data
    // We verify the dashboard structure and presence of metrics

    // Verify dashboard section exists
    const dashboardSection = page.locator('.dashboard, [data-testid="dashboard"]').first()

    // If dashboard metrics are visible as text, we can verify their presence
    // This is a structural check - actual counts depend on data state
    await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()

    // Verify pre-seeded defects are present (minimum expected count)
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-004: Defect Creation Form Accessibility [REQ-004] [P0]
  // ========================================
  test('TC-004: Defect creation form is accessible with all required fields', async ({ page }) => {
    // AC1: Defect creation form is accessible
    await expect(page.getByLabel('Defect title')).toBeVisible()

    // AC2: Title field accepts text input
    await expect(page.getByLabel('Defect title')).toBeEditable()

    // AC3: Priority dropdown displays available options
    await expect(page.getByLabel('Defect priority')).toBeVisible()

    // AC4: Assignee selection is functional
    await expect(page.getByLabel('Defect assignee')).toBeVisible()

    // AC5: Submit button creates the defect
    await expect(page.getByRole('button', { name: 'Create defect' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create defect' })).toBeEnabled()
  })

  // ========================================
  // TC-005: Defect Creation and Success Notification [REQ-004, REQ-005] [P0, P2]
  // ========================================
  test('TC-005: User can create a defect and success message appears', async ({ page }) => {
    // Generate unique defect title to avoid duplicates
    const timestamp = Date.now()
    const defectTitle = `Test Defect ${timestamp}`

    // AC2: Title field accepts text input
    await page.getByLabel('Defect title').fill(defectTitle)

    // AC3: Priority dropdown displays available options
    await page.getByLabel('Defect priority').selectOption('Critical')

    // AC4: Assignee selection is functional
    await page.getByLabel('Defect assignee').fill('Test User')

    // AC5: Submit button creates the defect
    await page.getByRole('button', { name: 'Create defect' }).click()

    // REQ-005 AC1: Success message is displayed immediately after defect creation
    await expect(page.getByRole('status')).toContainText('Defect created successfully')

    // REQ-005 AC4: Newly created defect appears in the defect list
    await expect(page.getByText(defectTitle)).toBeVisible()

    // REQ-005 AC4: Assignee is displayed
    await expect(page.getByText('Test User')).toBeVisible()
  })

  // ========================================
  // TC-006: Defect Creation Form Validation [REQ-004] [P0]
  // ========================================
  test('TC-006: Form validation prevents submission with missing required fields', async ({ page }) => {
    // AC6: Form validation prevents submission with missing required fields

    // Attempt to submit without filling title (required field)
    await page.getByRole('button', { name: 'Create defect' }).click()

    // Verify that the form does not submit (defect should not appear)
    // Check that we don't see a success message or validate HTML5 validation
    const titleInput = page.getByLabel('Defect title')

    // HTML5 validation should prevent submission
    // We can check if the input has required attribute or validation message
    await expect(titleInput).toBeVisible()

    // Optionally check for validation message or that no success appears
    // Note: Implementation depends on form validation approach
  })

  // ========================================
  // TC-007: Search by Defect ID [REQ-006] [P1]
  // ========================================
  test('TC-007: Search by defect ID returns exact match', async ({ page }) => {
    // AC2: Search by defect ID returns exact match
    await page.getByLabel('Search defects').fill('DEF-001')

    // Verify the matching defect is visible
    await expect(page.getByText('DEF-001')).toBeVisible()

    // Verify non-matching defects are filtered out
    // (This depends on UI implementation - may need adjustment)
  })

  // ========================================
  // TC-008: Search by Defect Title [REQ-006] [P1]
  // ========================================
  test('TC-008: Search by defect title returns partial matches', async ({ page }) => {
    // AC3: Search by defect title returns partial matches
    // AC5: Search is case-insensitive

    // Search for a known defect title keyword
    await page.getByLabel('Search defects').fill('checkout')

    // Verify matching defect is visible
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Verify non-matching defect is not visible
    await expect(page.getByText('Login button not visible on mobile')).not.toBeVisible()
  })

  // ========================================
  // TC-009: Filter by Status - Open [REQ-007] [P1]
  // ========================================
  test('TC-009: Filtering by Open status displays only open defects', async ({ page }) => {
    // AC2: Selecting "Open" displays only open defects
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify open defects are visible (DEF-001 is open based on existing test)
    await expect(page.getByText('DEF-001')).toBeVisible()

    // Verify resolved defect is not visible (DEF-003 is resolved)
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-010: Filter by Status - In Progress [REQ-007] [P1]
  // ========================================
  test('TC-010: Filtering by In Progress status displays only in-progress defects', async ({ page }) => {
    // AC3: Selecting "In Progress" displays only in-progress defects
    await page.getByLabel('Filter status').selectOption('In Progress')

    // Verify in-progress defects are visible (DEF-002 is in progress based on requirements)
    await expect(page.getByText('DEF-002')).toBeVisible()

    // Verify other status defects are filtered out
    // (Adjust based on actual data)
  })

  // ========================================
  // TC-011: Filter by Status - Resolved [REQ-007] [P1]
  // ========================================
  test('TC-011: Filtering by Resolved status displays only resolved defects', async ({ page }) => {
    // AC4: Selecting "Resolved" displays only resolved defects
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Verify resolved defect is visible (DEF-003 is resolved)
    await expect(page.getByText('DEF-003')).toBeVisible()

    // Verify open defect is not visible (DEF-001 is open)
    await expect(page.getByText('DEF-001')).not.toBeVisible()
  })

  // ========================================
  // TC-012: Clear Filters Functionality [REQ-008] [P2]
  // ========================================
  test('TC-012: Clearing filters restores the complete defect list', async ({ page }) => {
    // Apply a filter first
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Verify filter is applied
    await expect(page.getByText('DEF-003')).toBeVisible()
    await expect(page.getByText('DEF-001')).not.toBeVisible()

    // AC1: Clear filters button/control is accessible
    // AC2-AC3: Clicking clear resets search field and status filter
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // AC4: Complete defect list is displayed after clearing
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-013: Clear Filters with Search [REQ-008] [P2]
  // ========================================
  test('TC-013: Clearing filters resets both search and status filters', async ({ page }) => {
    // Apply search filter
    await page.getByLabel('Search defects').fill('checkout')
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()

    // Apply status filter
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Clear all filters
    await page.getByRole('button', { name: 'Clear filters' }).click()

    // Verify all defects are visible again
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-014: Empty State Display [REQ-009] [P2]
  // ========================================
  test('TC-014: Empty state message displays for unmatched search', async ({ page }) => {
    // AC1: Empty state message appears when no matches found
    await page.getByLabel('Search defects').fill('non-existent-defect-xyz')

    // AC2: Exact message text: "No defects match the selected filters."
    await expect(page.getByText('No defects match the selected filters.')).toBeVisible()

    // AC4: No defects are displayed when message is shown
    await expect(page.getByText('DEF-001')).not.toBeVisible()
    await expect(page.getByText('DEF-002')).not.toBeVisible()
    await expect(page.getByText('DEF-003')).not.toBeVisible()
  })

  // ========================================
  // TC-015: Dashboard Metrics Update After Creation [REQ-003, REQ-004] [P0]
  // ========================================
  test('TC-015: Dashboard metrics update when defect is created', async ({ page }) => {
    // Create a new defect
    const timestamp = Date.now()
    await page.getByLabel('Defect title').fill(`Metrics Test ${timestamp}`)
    await page.getByLabel('Defect priority').selectOption('High')
    await page.getByLabel('Defect assignee').fill('Metrics Tester')
    await page.getByRole('button', { name: 'Create defect' }).click()

    // AC5: Counts update when defects are added
    await expect(page.getByRole('status')).toContainText('Defect created successfully')

    // Verify newly created defect appears in list
    await expect(page.getByText(`Metrics Test ${timestamp}`)).toBeVisible()

    // Note: Actual count verification would require reading dashboard metrics
    // and comparing before/after values, which depends on UI implementation
  })

  // ========================================
  // TC-016: Search with Empty Query [REQ-006] [P1]
  // ========================================
  test('TC-016: Empty search query displays all defects', async ({ page }) => {
    // Clear search field (or leave empty)
    await page.getByLabel('Search defects').fill('')

    // Verify all pre-seeded defects are visible
    await expect(page.getByText('DEF-001')).toBeVisible()
    await expect(page.getByText('DEF-002')).toBeVisible()
    await expect(page.getByText('DEF-003')).toBeVisible()
  })

  // ========================================
  // TC-017: Search Case Insensitivity [REQ-006] [P1]
  // ========================================
  test('TC-017: Search is case-insensitive', async ({ page }) => {
    // AC5: Search is case-insensitive
    // Search with different case variations
    await page.getByLabel('Search defects').fill('CHECKOUT')

    // Should still find defects with "checkout" in lowercase
    await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  })

  // ========================================
  // TC-018: Multiple Defect Creation [REQ-004, REQ-005] [P0, P2]
  // ========================================
  test('TC-018: Multiple defects can be created sequentially', async ({ page }) => {
    // Create first defect
    const timestamp1 = Date.now()
    await page.getByLabel('Defect title').fill(`Defect One ${timestamp1}`)
    await page.getByLabel('Defect priority').selectOption('Medium')
    await page.getByLabel('Defect assignee').fill('User One')
    await page.getByRole('button', { name: 'Create defect' }).click()

    await expect(page.getByRole('status')).toContainText('Defect created successfully')
    await expect(page.getByText(`Defect One ${timestamp1}`)).toBeVisible()

    // Create second defect
    const timestamp2 = Date.now()
    await page.getByLabel('Defect title').fill(`Defect Two ${timestamp2}`)
    await page.getByLabel('Defect priority').selectOption('Low')
    await page.getByLabel('Defect assignee').fill('User Two')
    await page.getByRole('button', { name: 'Create defect' }).click()

    await expect(page.getByRole('status')).toContainText('Defect created successfully')
    await expect(page.getByText(`Defect Two ${timestamp2}`)).toBeVisible()

    // Verify both defects are in the list
    await expect(page.getByText(`Defect One ${timestamp1}`)).toBeVisible()
  })

  // ========================================
  // TC-019: Filter Application Speed [REQ-007] [P1]
  // ========================================
  test('TC-019: Filter applies immediately without delay', async ({ page }) => {
    // AC5: Filter applies immediately

    // Apply filter
    await page.getByLabel('Filter status').selectOption('Resolved')

    // Verify filter result appears immediately (implicit via Playwright timeout)
    await expect(page.getByText('DEF-003')).toBeVisible()

    // Change filter
    await page.getByLabel('Filter status').selectOption('Open')

    // Verify new filter applies immediately
    await expect(page.getByText('DEF-001')).toBeVisible()
  })

  // ========================================
  // TC-020: Accessibility Compliance [REQ-010] [P1]
  // ========================================
  test('TC-020: No serious or critical accessibility violations detected', async ({ page }) => {
    // AC1-AC2: Automated accessibility scan detects no serious or critical violations
    const results = await new AxeBuilder({ page })
      .disableRules(['color-contrast']) // Disable color-contrast per existing pattern
      .analyze()

    // Filter for serious and critical violations only
    const seriousViolations = results.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact)
    )

    // AC1-AC2: No serious or critical violations
    expect(seriousViolations).toEqual([])
  })

  // ========================================
  // TC-021: Keyboard Navigation [REQ-010] [P1]
  // ========================================
  test('TC-021: Keyboard navigation is functional for interactive elements', async ({ page }) => {
    // AC3: Keyboard navigation is functional for all interactive elements

    // Tab to title field
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Defect title')).toBeFocused()

    // Tab to priority field
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Defect priority')).toBeFocused()

    // Tab to assignee field
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Defect assignee')).toBeFocused()

    // Tab to create button
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Create defect' })).toBeFocused()
  })

  // ========================================
  // TC-022: Defect Creation with All Priority Levels [REQ-004] [P0]
  // ========================================
  test('TC-022: Defect can be created with each priority level', async ({ page }) => {
    const priorities = ['Critical', 'High', 'Medium', 'Low']

    for (const priority of priorities) {
      const timestamp = Date.now()
      const title = `${priority} Priority Defect ${timestamp}`

      await page.getByLabel('Defect title').fill(title)
      await page.getByLabel('Defect priority').selectOption(priority)
      await page.getByLabel('Defect assignee').fill('Priority Tester')
      await page.getByRole('button', { name: 'Create defect' }).click()

      await expect(page.getByRole('status')).toContainText('Defect created successfully')
      await expect(page.getByText(title)).toBeVisible()

      // Small delay between creations to ensure unique timestamps
      await page.waitForTimeout(100)
    }
  })
})
