/**
 * Optional RLS check against the real Supabase project.
 *
 * Skipped by default so `npm test` never touches the network. Run it with:
 *   RUN_RLS_TESTS=1 npx vitest run src/lib/rls.test.ts
 * The script stops with exit code 2 and a clear message when
 * VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set (checked in the
 * environment first, then in .env).
 */
/// <reference types="node" />
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

const enabled = process.env.RUN_RLS_TESTS === '1'

describe.skipIf(!enabled)('Supabase RLS with the anon key (optional)', () => {
  it(
    'blocks anonymous access to admin data while public data stays readable',
    () => {
      const result = spawnSync(process.execPath, ['scripts/check-rls.mjs'], {
        encoding: 'utf8',
        env: process.env,
      })

      const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`.trim()
      expect(result.status, output).toBe(0)
    },
    30_000
  )
})
