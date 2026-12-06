import { test, expect } from '@playwright/test'
import { source } from 'axe-core'

for (const path of ['/', '/browse', '/signin', '/privacy', '/safety']) {
  test(`WCAG 2.2 AA checks for ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.evaluate(source)
    const violations = await page.evaluate(async () => {
      const { violations } = await (window as Window & { axe?: typeof import('axe-core') }).axe!.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
      return violations.map(({ id, nodes }) => ({ id, targets: nodes.flatMap(({ target }) => target) }))
    })
    expect(violations).toEqual([])
  })
}

test('sign-in can be completed by keyboard through the submit control', async ({ page }) => {
  await page.goto('/signin')
  await page.getByLabel('Email', { exact: true }).focus()
  await page.keyboard.type('keyboard@example.invalid')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Send sign-in link' })).toBeFocused()
})
