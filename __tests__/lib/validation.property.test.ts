// Feature: soawn-biology-exam-app, Property 1: Input Validation Rejects Invalid Credentials

/**
 * Property 1: Input Validation Rejects Invalid Credentials
 * Validates: Requirements 1.5
 *
 * For any string that is not a valid email format, or any password string shorter
 * than 8 characters, the client-side validation function SHALL reject the input
 * and return a non-empty error message.
 *
 * Properties tested:
 *   1. validateEmail returns a non-null, non-empty string for emails without '@'
 *   2. validateEmail returns a non-null, non-empty string for emails without a domain (e.g. 'user@')
 *   3. validateEmail returns null for valid emails (e.g. 'user@example.com')
 *   4. validatePassword returns a non-null, non-empty string for passwords shorter than 8 characters
 *   5. validatePassword returns null for passwords of 8+ characters
 */

import * as fc from 'fast-check'
import { validateEmail, validatePassword } from '@/lib/validation'

// ---------------------------------------------------------------------------
// Helpers / Arbitraries
// ---------------------------------------------------------------------------

/**
 * Strings that contain no '@' character — guaranteed invalid emails.
 * We restrict to printable ASCII to avoid whitespace-only strings that the
 * validator also rejects (empty / blank), keeping the test focused on the
 * "no @" case.
 */
const noAtSignStringArb = fc
  .string({ minLength: 1, maxLength: 50 })
  .filter((s) => !s.includes('@') && s.trim().length > 0)

/**
 * Strings of the form "something@" with nothing after the '@'.
 * These have an '@' but no domain part, so they should be rejected.
 */
const noDomainEmailArb = fc
  .string({ minLength: 1, maxLength: 30 })
  .filter((s) => !s.includes('@') && s.trim().length > 0)
  .map((local) => `${local}@`)

/**
 * Valid email addresses constructed as "local@domain.tld".
 * We build them manually to avoid relying on fc.emailAddress() which may
 * produce edge-case formats that the regex in validation.ts doesn't accept.
 */
const validEmailArb = fc
  .tuple(
    fc.stringMatching(/^[a-zA-Z0-9]+$/), // local part: alphanumeric only
    fc.stringMatching(/^[a-zA-Z0-9]+$/), // domain label
    fc.stringMatching(/^[a-zA-Z]{2,4}$/), // TLD: 2–4 letters
  )
  .filter(([local, domain, tld]) => local.length > 0 && domain.length > 0 && tld.length >= 2)
  .map(([local, domain, tld]) => `${local}@${domain}.${tld}`)

/**
 * Short passwords: length 0–7 (all should be rejected).
 */
const shortPasswordArb = fc.string({ minLength: 0, maxLength: 7 })

/**
 * Valid passwords: length 8 or more.
 */
const validPasswordArb = fc.string({ minLength: 8, maxLength: 64 })

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Property 1: Input Validation Rejects Invalid Credentials', () => {
  // -------------------------------------------------------------------------
  // Email validation — invalid inputs
  // -------------------------------------------------------------------------

  it('validateEmail returns a non-null, non-empty error for emails without "@"', () => {
    fc.assert(
      fc.property(noAtSignStringArb, (email) => {
        const result = validateEmail(email)
        expect(result).not.toBeNull()
        expect(typeof result).toBe('string')
        expect((result as string).length).toBeGreaterThan(0)
      }),
      { numRuns: 100 }
    )
  })

  it('validateEmail returns a non-null, non-empty error for emails without a domain (e.g. "user@")', () => {
    fc.assert(
      fc.property(noDomainEmailArb, (email) => {
        const result = validateEmail(email)
        expect(result).not.toBeNull()
        expect(typeof result).toBe('string')
        expect((result as string).length).toBeGreaterThan(0)
      }),
      { numRuns: 100 }
    )
  })

  // -------------------------------------------------------------------------
  // Email validation — valid inputs
  // -------------------------------------------------------------------------

  it('validateEmail returns null for valid emails (e.g. "user@example.com")', () => {
    fc.assert(
      fc.property(validEmailArb, (email) => {
        const result = validateEmail(email)
        expect(result).toBeNull()
      }),
      { numRuns: 100 }
    )
  })

  // -------------------------------------------------------------------------
  // Password validation — invalid inputs
  // -------------------------------------------------------------------------

  it('validatePassword returns a non-null, non-empty error for passwords shorter than 8 characters', () => {
    fc.assert(
      fc.property(shortPasswordArb, (password) => {
        const result = validatePassword(password)
        expect(result).not.toBeNull()
        expect(typeof result).toBe('string')
        expect((result as string).length).toBeGreaterThan(0)
      }),
      { numRuns: 100 }
    )
  })

  // -------------------------------------------------------------------------
  // Password validation — valid inputs
  // -------------------------------------------------------------------------

  it('validatePassword returns null for passwords of 8 or more characters', () => {
    fc.assert(
      fc.property(validPasswordArb, (password) => {
        const result = validatePassword(password)
        expect(result).toBeNull()
      }),
      { numRuns: 100 }
    )
  })
})
