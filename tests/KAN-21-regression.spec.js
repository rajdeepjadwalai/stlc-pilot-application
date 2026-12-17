import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// KAN-21: Create a Defect
// Covers REQ-001..REQ-007 defined in docs/artifacts/KAN-21/ph0_test_requirements.md

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

async function getTotalDefectsMetric(page) {
  const metric = page
    .getByRole('article')
    .filter({ has: page.getByText('Total defects') })
  const text = await metric.locator('strong').innerText()
  return Number(text)
}

async function getOpenMetric(page) {
  const metric = page
    .getByRole('article')
    .filter({ has: page.getByText('Open', { exact: true }) })
  const text = await metric.locator('strong').innerText()
  return Number(text)
}

test('TC-001: creates a defect with valid title, priority, and assignee [REQ-005] [KAN-21]', async ({ page }) => {
  const rowCountBefore = await page.locator('tbody tr').count()

  await page.getByLabel('Defect title').fill('Payment receipt is missing')
  await page.getByLabel('Defect priority').selectOption('Critical')
  await page.getByLabel('Defect assignee').fill('Neha')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toContainText('Defect created successfully')
  await expect(page.getByText('Payment receipt is missing')).toBeVisible()

  const newRow = page.locator('tbody tr', { hasText: 'Payment receipt is missing' })
  await expect(newRow).toContainText('Neha')
  await expect(newRow).toContainText('Open')
  await expect(newRow.locator('strong')).toHaveText(/^DEF-\d{3}$/)

  await expect(page.locator('tbody tr')).toHaveCount(rowCountBefore + 1)
})

test('TC-002: does not create a defect when title is empty [REQ-001] [KAN-21]', async ({ page }) => {
  const rowCountBefore = await page.locator('tbody tr').count()

  await page.getByLabel('Defect assignee').fill('Neha')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toHaveCount(0)
  await expect(page.locator('tbody tr')).toHaveCount(rowCountBefore)
})

test('TC-003: does not create a defect when assignee is empty [REQ-002] [KAN-21]', async ({ page }) => {
  const rowCountBefore = await page.locator('tbody tr').count()

  await page.getByLabel('Defect title').fill('Payment receipt is missing')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toHaveCount(0)
  await expect(page.locator('tbody tr')).toHaveCount(rowCountBefore)
})

test('TC-004: does not create a defect when title and assignee are both empty [REQ-003] [KAN-21]', async ({ page }) => {
  const rowCountBefore = await page.locator('tbody tr').count()

  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toHaveCount(0)
  await expect(page.locator('tbody tr')).toHaveCount(rowCountBefore)
})

test('TC-005: priority select exposes Low, Medium, High, Critical and defaults to Medium [REQ-004] [KAN-21]', async ({ page }) => {
  const prioritySelect = page.getByLabel('Defect priority')
  await expect(prioritySelect).toHaveValue('Medium')

  const optionTexts = await prioritySelect.locator('option').allTextContents()
  expect(optionTexts).toEqual(['Low', 'Medium', 'High', 'Critical'])
})

for (const priority of ['Low', 'Medium', 'High', 'Critical']) {
  test(`TC-006.${priority}: creates a defect with ${priority} priority and shows the correct badge [REQ-004] [KAN-21]`, async ({ page }) => {
    const title = `Priority check ${priority} issue`

    await page.getByLabel('Defect title').fill(title)
    await page.getByLabel('Defect priority').selectOption(priority)
    await page.getByLabel('Defect assignee').fill('Neha')
    await page.getByRole('button', { name: 'Create defect' }).click()

    const newRow = page.locator('tbody tr', { hasText: title })
    await expect(newRow).toContainText(priority)
  })
}

test('TC-007: total defects metric increments by 1 after a successful creation [REQ-006] [KAN-21]', async ({ page }) => {
  const before = await getTotalDefectsMetric(page)

  await page.getByLabel('Defect title').fill('Dashboard metric check defect')
  await page.getByLabel('Defect priority').selectOption('Low')
  await page.getByLabel('Defect assignee').fill('Neha')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toContainText('Defect created successfully')
  await expect
    .poll(() => getTotalDefectsMetric(page))
    .toBe(before + 1)
})

test('TC-008: open defects metric increments by 1 after a successful creation [REQ-006] [KAN-21]', async ({ page }) => {
  const before = await getOpenMetric(page)

  await page.getByLabel('Defect title').fill('Open metric check defect')
  await page.getByLabel('Defect priority').selectOption('High')
  await page.getByLabel('Defect assignee').fill('Neha')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toContainText('Defect created successfully')
  await expect
    .poll(() => getOpenMetric(page))
    .toBe(before + 1)
})

test('TC-009: form resets title, assignee, and priority after a successful creation [REQ-007] [KAN-21]', async ({ page }) => {
  await page.getByLabel('Defect title').fill('Form reset check defect')
  await page.getByLabel('Defect priority').selectOption('High')
  await page.getByLabel('Defect assignee').fill('Neha')
  await page.getByRole('button', { name: 'Create defect' }).click()

  await expect(page.getByRole('status')).toContainText('Defect created successfully')
  await expect(page.getByLabel('Defect title')).toHaveValue('')
  await expect(page.getByLabel('Defect assignee')).toHaveValue('')
  await expect(page.getByLabel('Defect priority')).toHaveValue('Medium')
})

test('TC-010: Create Defect panel has no serious accessibility violations [KAN-21]', async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .include('#create')
    .disableRules(['color-contrast'])
    .analyze()

  expect(results.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact))).toEqual([])
})
