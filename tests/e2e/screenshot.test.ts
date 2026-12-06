import { test, expect } from '@playwright/test'

const pages = [
  { path: '/', heading: /lost something/i },
  { path: '/browse', heading: 'Browse listings' },
  { path: '/privacy', heading: /privacy/i },
  { path: '/safety', heading: /safety/i },
  { path: '/signin', heading: 'Sign in' },
]

for (const { path, heading } of pages) {
  test(`${path} renders a public page without horizontal overflow`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.ok()).toBe(true)
    await expect(page.getByRole('main').getByRole('heading', { name: heading, exact: typeof heading === 'string' }).first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
  })
}

test('browse search uses the query string', async ({ page }) => {
  await page.goto('/browse')
  await page.getByRole('textbox', { name: 'Search listings' }).fill('wallet')
  await page.getByLabel('Report type').selectOption('found')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page).toHaveURL(/q=wallet&type=found/)
  await expect(page.getByRole('textbox', { name: 'Search listings' })).toHaveValue('wallet')
})

test('signed-out users are sent to sign-in', async ({ page }) => {
  for (const path of ['/report/lost', '/report/found', '/dashboard', '/moderation']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/signin$/)
  }
})

test('home report actions lead to authentication and return a security policy', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.headers()['x-content-type-options']).toBe('nosniff')
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  await page.getByRole('link', { name: 'I lost something' }).click()
  await expect(page).toHaveURL(/\/signin$/)
})

test('invalid item IDs return a 404', async ({ page }) => {
  const response = await page.goto('/items/not-a-listing')
  expect(response?.status()).toBe(404)
})
