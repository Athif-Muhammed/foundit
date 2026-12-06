import { test, expect, type Browser } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'

test('two reporters recover an item through matching, claim review and return confirmation', async ({ browser, baseURL }) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || !serviceKey || !baseURL) throw new Error('Local Supabase and all three test credentials are required.')
  if (!['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)) {
    throw new Error('The recovery suite creates and removes data on a disposable local Supabase instance.')
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  const createdUsers: string[] = []
  const contexts: Awaited<ReturnType<Browser['newContext']>>[] = []
  const run = crypto.randomUUID().slice(0, 8)
  const { data: community, error: communityError } = await admin.from('communities')
    .insert({ name: `Test Campus ${run}`, public_identifier: `workflow-${run}` }).select('id').single()
  if (communityError || !community) throw communityError ?? new Error('Test community not created.')

  async function actor(name: string) {
    const email = `${name}-${run}@example.test`
    const password = crypto.randomUUID()
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
    if (error || !data.user) throw error ?? new Error('Test user not created.')
    createdUsers.push(data.user.id)
    const context = await browser.newContext({ baseURL })
    contexts.push(context)
    const client = createServerClient(url!, key!, {
      cookies: {
        getAll: () => [],
        setAll: async (cookies) => {
          await context.addCookies(cookies.map(({ name: cookieName, value }) => ({
            name: cookieName, value, url: baseURL!,
          })))
        },
      },
    })
    const { error: signInError } = await client.auth.signInWithPassword({ email, password })
    if (signInError) throw signInError
    return context.newPage()
  }

  async function report(page: Awaited<ReturnType<typeof actor>>, type: 'lost' | 'found') {
    await page.goto(`/report/${type}`)
    await page.getByLabel('Item title').fill(`${type} sample wallet ${run}`)
    await page.getByRole('combobox', { name: 'Category' }).click()
    await page.getByRole('option', { name: 'Accessories' }).click()
    await page.getByLabel('Colour', { exact: true }).fill('Black')
    await page.getByLabel('Brand (optional)').fill('Sample')
    await page.getByRole('combobox', { name: 'Community' }).click()
    await page.getByRole('option', { name: `Test Campus ${run}` }).click()
    await page.getByLabel('Description', { exact: true }).fill('Small leather wallet')
    await page.getByLabel('Approximate location').fill('Main Library')
    await page.getByLabel('Date', { exact: true }).fill('2026-01-10')
    if (type === 'found') {
      await page.getByLabel('Safe handover location').fill('Security desk')
      await page.locator('input[type=file]').setInputFiles({
        name: 'sample.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMQSzUBAAFEALBsWfmKAAAAAElFTkSuQmCC',
          'base64',
        ),
      })
    }
    await page.getByRole('button', { name: `Report ${type} item` }).click()
    await expect(page).toHaveURL(/\/items\/[0-9a-f-]+$/)
  }

  try {
    const owner = await actor('owner')
    const finder = await actor('finder')
    await report(owner, 'lost')
    await report(finder, 'found')
    const foundUrl = finder.url()
    await owner.goto('/dashboard')
    await expect(owner.getByRole('heading', { name: /Potential match found/ })).toBeVisible()
    await owner.getByRole('link', { name: 'View details' }).click()
    await expect(owner).toHaveURL(foundUrl)
    const photo = owner.getByRole('img', { name: /found sample wallet.*photo 1/ })
    await expect(photo).toBeVisible()
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
    await owner.getByRole('link', { name: 'Claim this item' }).click()
    await owner.getByLabel('Private identifying details').fill('Blue stitching under the lining')
    await owner.getByRole('button', { name: 'Submit claim' }).click()
    await expect(owner).toHaveURL(/\/dashboard$/)
    await finder.goto('/dashboard')
    await finder.getByText('Private evidence').click()
    await expect(finder.getByText('Blue stitching under the lining')).toBeVisible()
    await finder.getByRole('button', { name: 'Approve claim' }).click()
    await expect(finder.getByRole('button', { name: 'Confirm item returned' })).toBeVisible()
    await owner.reload()
    await expect(owner.getByText('Safe handover location Security desk')).toBeVisible()
    await expect(owner.getByRole('heading', { name: /Item returned/ })).toHaveCount(0)
    await finder.getByRole('button', { name: 'Confirm item returned' }).click()
    await expect(finder.getByText(/Return recorded on/)).toBeVisible()
    await owner.reload()
    await expect(owner.getByRole('heading', { name: /Item returned/ })).toBeVisible()
    await expect(owner.getByText(/Return recorded on/)).toBeVisible()
  } finally {
    await Promise.all(contexts.map((context) => context.close()))
    const cleanup = await admin.from('communities').delete().eq('id', community.id)
    if (cleanup.error) throw cleanup.error
    for (const id of createdUsers) {
      const bucket = admin.storage.from('item-images')
      const { data: files, error: listError } = await bucket.list(id)
      if (listError) throw listError
      if (files?.length) {
        const { error: storageError } = await bucket.remove(files.map((file) => `${id}/${file.name}`))
        if (storageError) throw storageError
      }
      const { error } = await admin.auth.admin.deleteUser(id)
      if (error) throw error
    }
  }
})
