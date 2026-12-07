import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const initialDefects = [
  ['DEF-001', 'Login button not visible on mobile', 'High', 'Open', 'Asha'],
  ['DEF-002', 'Incorrect total on checkout', 'Critical', 'In Progress', 'Ravi'],
  ['DEF-003', 'Profile image upload fails', 'Medium', 'Resolved', 'Maya'],
]

async function createDefect(page, { title, priority = 'Medium', assignee = 'QA Tester' }) {
  await page.getByLabel('Defect title').fill(title)
  await page.getByLabel('Defect priority').selectOption(priority)
  await page.getByLabel('Defect assignee').fill(assignee)
  await page.getByRole('button', { name: 'Create defect' }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('TC-001/TC-002: application loads and displays the defect dashboard', async ({ page }) => {
  await expect(page).toHaveTitle(/STLC/i)
  await expect(page.getByRole('heading', { name: 'Defect Management' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Recent defects' })).toBeVisible()
})

test('TC-003 to TC-005: initial defects and their details are visible', async ({ page }) => {
  for (const [id, title, priority, status, assignee] of initialDefects) {
    const row = page.getByRole('row').filter({ hasText: id })
    await expect(row).toBeVisible()
    await expect(row).toContainText(title)
    await expect(row).toContainText(priority)
    await expect(row).toContainText(status)
    await expect(row).toContainText(assignee)
  }
})

test('TC-006 to TC-009: dashboard metrics match the initial defect data', async ({ page }) => {
  const metrics = page.getByRole('region', { name: 'Defect metrics' })
  await expect(metrics).toContainText('Total defects')
  await expect(metrics).toContainText('3')
  await expect(metrics).toContainText('Open')
  await expect(metrics).toContainText('1')
  await expect(metrics).toContainText('In progress')
  await expect(metrics).toContainText('Resolved')
})

test('TC-010: metrics update immediately after defect creation', async ({ page }) => {
  const metrics = page.getByRole('region', { name: 'Defect metrics' })
  await expect(metrics).toContainText('3')

  await createDefect(page, { title: 'KAN-1 metric validation', priority: 'High', assignee: 'QA Tester' })

  await expect(metrics).toContainText('4')
  await expect(page.getByText('KAN-1 metric validation')).toBeVisible()
  await expect(page.getByText('Open', { exact: true }).first()).toBeVisible()
})

test('TC-011/TC-017: creates a defect with valid data and DEF-004 ID', async ({ page }) => {
  await createDefect(page, {
    title: 'Test Defect from KAN-1',
    priority: 'High',
    assignee: 'QA Tester',
  })

  await expect(page.getByRole('status')).toContainText('Defect created successfully')
  const newRow = page.getByRole('row').filter({ hasText: 'DEF-004' })
  await expect(newRow).toContainText('Test Defect from KAN-1')
  await expect(newRow).toContainText('High')
  await expect(newRow).toContainText('Open')
  await expect(newRow).toContainText('QA Tester')
})

test('TC-012: required title and assignee fields prevent invalid submission', async ({ page }) => {
  await page.getByRole('button', { name: 'Create defect' }).click()
  await expect(page.getByText('Defect created successfully')).not.toBeVisible()
  await expect(page.getByLabel('Defect title')).toHaveValue('')
  await expect(page.getByLabel('Defect assignee')).toHaveValue('')
})

test('TC-013: title renders special characters safely', async ({ page }) => {
  const title = "Bug #123 @component: <script>alert('xss')</script>"
  await createDefect(page, { title, priority: 'Low', assignee: 'Security Tester' })

  const row = page.getByRole('row').filter({ hasText: 'DEF-004' })
  await expect(row).toContainText(title)
  await expect(page.locator('script')).toHaveCount(0)
})

test('TC-015: supports every configured priority', async ({ page }) => {
  for (const priority of ['Low', 'Medium', 'High', 'Critical']) {
    await createDefect(page, {
      title: `${priority} priority validation`,
      priority,
      assignee: 'QA Tester',
    })
    await expect(page.getByText(`${priority} priority validation`)).toBeVisible()
  }

  const newRows = page.getByRole('row').filter({ hasText: 'priority validation' })
  await expect(newRows).toHaveCount(4)
})

test('TC-018: sequential defect creation produces unique IDs', async ({ page }) => {
  for (let index = 1; index <= 5; index += 1) {
    await createDefect(page, {
      title: `Sequential defect ${index}`,
      priority: 'Medium',
      assignee: 'QA Tester',
    })
  }

  for (let index = 4; index <= 8; index += 1) {
    await expect(page.getByText(`DEF-${String(index).padStart(3, '0')}`, { exact: true }).first()).toBeVisible()
  }
})

test('TC-019/TC-020: successful creation shows an accessible success status', async ({ page }) => {
  await createDefect(page, { title: 'Success feedback validation', assignee: 'QA Tester' })

  const status = page.getByRole('status')
  await expect(status).toContainText('Defect created successfully')
  await expect(status).toBeVisible()
})

test('TC-021 to TC-026: searches by title and defect ID case-insensitively', async ({ page }) => {
  const search = page.getByLabel('Search defects')

  await search.fill('checkout')
  await expect(page.getByText('Incorrect total on checkout')).toBeVisible()
  await expect(page.getByText('Login button not visible on mobile')).not.toBeVisible()

  await search.fill('DEF-001')
  await expect(page.getByText('DEF-001', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('DEF-002', { exact: true })).not.toBeVisible()

  await search.fill('MOBILE')
  await expect(page.getByText('Login button not visible on mobile')).toBeVisible()
})

test('TC-027 to TC-030: filters defects by status', async ({ page }) => {
  const statusFilter = page.getByLabel('Filter status')

  await statusFilter.selectOption('Open')
  await expect(page.getByText('DEF-001', { exact: true })).toBeVisible()
  await expect(page.getByText('DEF-002', { exact: true })).not.toBeVisible()

  await statusFilter.selectOption('In Progress')
  await expect(page.getByText('DEF-002', { exact: true })).toBeVisible()
  await expect(page.getByText('DEF-001', { exact: true })).not.toBeVisible()

  await statusFilter.selectOption('Resolved')
  await expect(page.getByText('DEF-003', { exact: true })).toBeVisible()
  await expect(page.getByText('DEF-002', { exact: true })).not.toBeVisible()

  await statusFilter.selectOption('All')
  await expect(page.getByText('DEF-001', { exact: true })).toBeVisible()
  await expect(page.getByText('DEF-002', { exact: true })).toBeVisible()
  await expect(page.getByText('DEF-003', { exact: true })).toBeVisible()
})

test('TC-031/TC-032: clear filters restores search and status defaults', async ({ page }) => {
  await page.getByLabel('Search defects').fill('checkout')
  await page.getByLabel('Filter status').selectOption('In Progress')
  await page.getByRole('button', { name: 'Clear filters' }).click()

  await expect(page.getByLabel('Search defects')).toHaveValue('')
  await expect(page.getByLabel('Filter status')).toHaveValue('All')
  await expect(page.getByText('DEF-001', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('DEF-002', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('DEF-003', { exact: true }).first()).toBeVisible()
})

test('TC-033/TC-034: unmatched search displays an empty state', async ({ page }) => {
  await page.getByLabel('Search defects').fill('not-a-real-defect')
  await expect(page.getByText('No defects match the selected filters.')).toBeVisible()
})

test('TC-035: page has no serious or critical axe accessibility violations', async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze()
  const seriousViolations = results.violations.filter((violation) =>
    ['serious', 'critical'].includes(violation.impact)
  )
  expect(seriousViolations).toEqual([])
})
