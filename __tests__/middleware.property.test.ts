// Feature: soawn-biology-exam-app, Property 2: Protected Routes Redirect Unauthenticated Users

/**
 * Property 2: Protected Routes Redirect Unauthenticated Users
 * Validates: Requirements 1.6
 *
 * For any route path that requires authentication (/dashboard, /exam, /results),
 * isProtectedPath() SHALL return true.
 * For public paths (/, /login, /_next/..., /api/auth/...), it SHALL return false.
 *
 * isProtectedPath is a pure function exported from middleware.ts.
 * We stub out next/server and @supabase/ssr so the module loads in the jsdom
 * test environment without needing a real Edge Runtime.
 */

// Stub next/server before importing middleware so the module can load in jsdom
jest.mock('next/server', () => ({
  NextResponse: {
    next: jest.fn(() => ({ cookies: { set: jest.fn() } })),
    redirect: jest.fn(),
  },
}))

// Stub @supabase/ssr — not needed for the pure isProtectedPath function
jest.mock('@supabase/ssr', () => ({
  createServerClient: jest.fn(),
}))

import * as fc from 'fast-check'
import { isProtectedPath } from '@/middleware'

// The protected prefixes as defined in middleware.ts
const PROTECTED_PREFIXES = ['/dashboard', '/exam', '/results'] as const

// Arbitrary for a URL-safe path segment (no slashes)
const pathSegmentArb = fc.stringMatching(/^[a-zA-Z0-9_-]{1,20}$/)

// Arbitrary for a protected path: one of the protected prefixes, optionally with a sub-path
const protectedPathArb = fc.oneof(
  // Exact prefix paths
  fc.constantFrom(...PROTECTED_PREFIXES),
  // Prefix + sub-path (e.g. /dashboard/settings, /exam/some-session-id)
  fc.tuple(fc.constantFrom(...PROTECTED_PREFIXES), pathSegmentArb).map(
    ([prefix, segment]) => `${prefix}/${segment}`
  ),
  // Prefix + deeper sub-path
  fc.tuple(fc.constantFrom(...PROTECTED_PREFIXES), pathSegmentArb, pathSegmentArb).map(
    ([prefix, seg1, seg2]) => `${prefix}/${seg1}/${seg2}`
  )
)

// Arbitrary for a public path that does NOT start with any protected prefix
const publicPathArb = fc.oneof(
  // Root
  fc.constant('/'),
  // Login page
  fc.constant('/login'),
  // Next.js static assets
  fc.tuple(pathSegmentArb).map(([seg]) => `/_next/static/${seg}`),
  fc.constant('/_next/static/chunks/main.js'),
  fc.constant('/_next/image'),
  // Auth API routes
  fc.constant('/api/auth/callback'),
  fc.tuple(pathSegmentArb).map(([seg]) => `/api/auth/${seg}`),
  // Other arbitrary public paths that don't start with protected prefixes
  fc
    .tuple(pathSegmentArb)
    .map(([seg]) => `/${seg}`)
    .filter(
      (p) => !PROTECTED_PREFIXES.some((prefix) => p.startsWith(prefix))
    )
)

describe('Property 2: Protected Routes Redirect Unauthenticated Users', () => {
  it('isProtectedPath returns true for all protected route paths', () => {
    fc.assert(
      fc.property(protectedPathArb, (pathname) => {
        expect(isProtectedPath(pathname)).toBe(true)
      }),
      { numRuns: 200 }
    )
  })

  it('isProtectedPath returns false for public paths', () => {
    fc.assert(
      fc.property(publicPathArb, (pathname) => {
        expect(isProtectedPath(pathname)).toBe(false)
      }),
      { numRuns: 200 }
    )
  })

  it('specific protected paths return true', () => {
    const protectedPaths = [
      '/dashboard',
      '/dashboard/anything',
      '/exam',
      '/exam/some-session-id',
      '/results/some-session-id',
    ]
    for (const path of protectedPaths) {
      expect(isProtectedPath(path)).toBe(true)
    }
  })

  it('specific public paths return false', () => {
    const publicPaths = [
      '/',
      '/login',
      '/_next/static/chunks/main.js',
      '/_next/static/css/app.css',
      '/api/auth/callback',
      '/api/auth/signout',
    ]
    for (const path of publicPaths) {
      expect(isProtectedPath(path)).toBe(false)
    }
  })
})
