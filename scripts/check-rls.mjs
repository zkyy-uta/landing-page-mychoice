/**
 * RLS access check for MyChoice using only the public anon key.
 *
 * The admin role check in the browser is not a security boundary. This script
 * verifies that the Supabase row level security (RLS) policies and table grants
 * block anonymous access to admin data, while public pages keep working.
 *
 * Safety:
 *   - Read checks only run SELECT requests.
 *   - Write checks only run PATCH / DELETE with a filter that matches no row
 *     (or a dummy id), so no real data changes even if a policy is wrong.
 *   - No INSERT requests are made, because some tables allow public inserts
 *     (waitlist_signups, review_likes) and a real row would be created.
 *
 * Usage:
 *   npm run test:rls
 *   RUN_RLS_TESTS=1 npx vitest run src/lib/rls.test.ts   (optional suite test)
 *
 * Exits with code 2 and a clear message when the Supabase URL or anon key is
 * missing (environment variables first, then .env).
 *
 * Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from the environment, or
 * from .env when the variables are not set.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function readEnv() {
  const env = { ...process.env }
  try {
    const raw = readFileSync(resolve(process.cwd(), '.env'), 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
      if (!match) continue
      const [, key, value] = match
      if (env[key] === undefined || env[key] === '') {
        env[key] = value.trim().replace(/^["']|["']$/g, '')
      }
    }
  } catch {
    // No .env file; environment variables must be set.
  }
  return env
}

const env = readEnv()
const SUPABASE_URL = (env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '')
const ANON_KEY = (env.VITE_SUPABASE_ANON_KEY ?? '').trim()

if (!SUPABASE_URL || !ANON_KEY) {
  const missing = [
    !SUPABASE_URL ? 'VITE_SUPABASE_URL' : null,
    !ANON_KEY ? 'VITE_SUPABASE_ANON_KEY' : null,
  ].filter(Boolean)
  console.error(`RLS check cannot run: missing ${missing.join(' and ')}.`)
  console.error('Set the variables in the environment or in .env, then run npm run test:rls again.')
  process.exit(2)
}

const DUMMY_UUID = '00000000-0000-0000-0000-000000000000'

async function rest(path, options = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${ANON_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })
  const text = await response.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }
  return { status: response.status, body }
}

function missingTable(result) {
  const code = result.body && typeof result.body === 'object' ? result.body.code : null
  const message =
    result.body && typeof result.body === 'object' ? String(result.body.message ?? '') : ''
  return code === 'PGRST205' || /does not exist|schema cache/i.test(message)
}

function deniedOrEmpty(result) {
  if (result.status === 401 || result.status === 403) return true
  return result.status < 300 && Array.isArray(result.body) && result.body.length === 0
}

function denied(result) {
  return result.status === 401 || result.status === 403
}

function summary(result) {
  return `status ${result.status}${result.body ? ` ${JSON.stringify(result.body).slice(0, 160)}` : ''}`
}

let failed = 0
let skipped = 0
let passed = 0

async function check(name, run) {
  try {
    const outcome = await run()
    if (outcome === 'skip') {
      skipped++
      console.log(`SKIP  ${name}`)
    } else if (outcome === true) {
      passed++
      console.log(`PASS  ${name}`)
    } else {
      failed++
      console.log(`FAIL  ${name}`)
      console.log(`      ${typeof outcome === 'string' ? outcome : 'unexpected result'}`)
    }
  } catch (error) {
    failed++
    console.log(`FAIL  ${name}`)
    console.log(`      ${error instanceof Error ? error.message : String(error)}`)
  }
}

/** An assert-helper that returns a description on failure, or true on success. */
function expectDeniedOrEmpty(name, result) {
  if (missingTable(result)) return 'skip'
  if (deniedOrEmpty(result)) return true
  return `${name}: expected access denied or 0 rows, got ${summary(result)}`
}

/* --------------------------------------------------------------- protected */

console.log('\nProtected admin data (anon must not read):')

await check('anon cannot read public.users', async () => {
  const result = await rest('users?select=id_pengguna,email,role,plan,status_akun&limit=5')
  return expectDeniedOrEmpty('users', result)
})

await check('anon cannot read public.admin_settings', async () => {
  const result = await rest('admin_settings?select=id,engine&limit=1')
  return expectDeniedOrEmpty('admin_settings', result)
})

await check('anon cannot read public.waitlist_signups', async () => {
  const result = await rest('waitlist_signups?select=email&limit=5')
  return expectDeniedOrEmpty('waitlist_signups', result)
})

await check('anon cannot read review author_email', async () => {
  const result = await rest('decision_history_reviews?select=id,author_email&limit=1')
  if (missingTable(result)) return 'skip'
  if (denied(result)) return true
  return `decision_history_reviews.author_email: expected 401/403, got ${summary(result)}`
})

await check('anon cannot read review moderation fields (status, resolved)', async () => {
  const result = await rest('decision_history_reviews?select=id,status,resolved&limit=1')
  if (missingTable(result)) return 'skip'
  if (denied(result)) return true
  return `decision_history_reviews moderation columns: expected 401/403, got ${summary(result)}`
})

await check('anon cannot filter reviews by hidden status', async () => {
  const result = await rest('decision_history_reviews?select=id&status=eq.hidden&limit=5')
  if (missingTable(result)) return 'skip'
  if (denied(result)) return true
  // A 400 from an unknown/unreadable "status" column, or an empty list when
  // RLS hides hidden rows, both mean hidden reviews are not exposed.
  if (result.status === 400) return true
  if (result.status < 300 && Array.isArray(result.body) && result.body.length === 0) return true
  return `decision_history_reviews status filter: expected access denied or 0 rows, got ${summary(result)}`
})

console.log('\nProtected admin data (anon must not write):')

await check('anon cannot change a user role', async () => {
  const result = await rest(`users?id_pengguna=eq.${DUMMY_UUID}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ role: 'admin' }),
  })
  if (missingTable(result)) return 'skip'
  if (denied(result)) return true
  return `users PATCH: expected 401/403, got ${summary(result)}`
})

await check('anon cannot change admin settings', async () => {
  // id 999999 is not the real settings row (id = 1), so nothing changes even
  // if the request were wrongly accepted.
  const result = await rest('admin_settings?id=eq.999999', {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ engine: {} }),
  })
  if (missingTable(result)) return 'skip'
  if (denied(result)) return true
  return `admin_settings PATCH: expected 401/403, got ${summary(result)}`
})

await check('anon cannot write catalogue tables', async () => {
  const tables = [
    ['categories', 'id_kategori=eq.-1'],
    ['subcategories', 'id_sub_kategori=eq.-1'],
    ['criteria', 'id_kriteria=eq.-1'],
    ['catalog_options', `id_pilihan_katalog=eq.${DUMMY_UUID}`],
  ]
  const problems = []
  for (const [table, filter] of tables) {
    const result = await rest(`${table}?${filter}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' },
    })
    if (missingTable(result)) continue
    if (!denied(result)) problems.push(`${table}: ${summary(result)}`)
  }
  return problems.length === 0 ? true : problems.join('; ')
})

await check('anon cannot moderate reviews', async () => {
  const result = await rest(`decision_history_reviews?id=eq.${DUMMY_UUID}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ status: 'hidden', resolved: true }),
  })
  if (missingTable(result)) return 'skip'
  if (denied(result)) return true
  return `decision_history_reviews PATCH: expected 401/403, got ${summary(result)}`
})

/* ------------------------------------------------------------------ public */

console.log('\nPublic data (anon must still read):')

async function expectReadable(table, query) {
  const result = await rest(`${table}?${query}`)
  if (missingTable(result)) return 'skip'
  if (result.status >= 200 && result.status < 300) return true
  return `${table}: expected 2xx, got ${summary(result)}`
}

await check('anon can read categories', () => expectReadable('categories', 'select=id_kategori&limit=1'))
await check('anon can read subcategories', () =>
  expectReadable('subcategories', 'select=id_sub_kategori&limit=1')
)
await check('anon can read criteria', () => expectReadable('criteria', 'select=id_kriteria&limit=1'))
await check('anon can read catalog_options', () =>
  expectReadable('catalog_options', 'select=id_pilihan_katalog&limit=1')
)
await check('anon can read review_likes', () => expectReadable('review_likes', 'select=id&limit=1'))
await check('anon can read public review columns', () =>
  expectReadable(
    'decision_history_reviews',
    'select=id,author_name,rating,review,category,created_at&limit=1'
  )
)

await check('anon can call the waitlist counter', async () => {
  const result = await rest('rpc/waitlist_count', { method: 'POST', body: '{}' })
  if (missingTable(result)) return 'skip'
  if (result.status >= 200 && result.status < 300) return true
  return `rpc/waitlist_count: expected 2xx, got ${summary(result)}`
})

console.log(`\n${passed} passed, ${failed} failed, ${skipped} skipped`)
if (failed > 0) {
  console.log('RLS check failed: anonymous access is broader than expected. Review supabase/*.sql policies.')
  process.exit(1)
}
console.log('RLS check passed: the anon key cannot reach admin data.')
