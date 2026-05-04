# Implementation Plan: สอวน. Biology Exam Practice App

## Overview

Implement a full-stack Next.js 14 (App Router) web application for practicing สอวน. Biology exam questions. The implementation follows an incremental approach: project scaffolding → database setup → core utilities → auth → shared UI → exam flow → dashboard → property-based tests. Each task builds on the previous and ends with all pieces wired together.

**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (Auth + PostgreSQL + RLS), Zustand, Recharts, Lucide React, fast-check (PBT)

---

## Tasks

- [x] 1. Project setup and configuration
  - Initialize Next.js 14 project with TypeScript and App Router (`npx create-next-app@latest`)
  - Install all dependencies: `@supabase/ssr`, `@supabase/supabase-js`, `zustand`, `recharts`, `lucide-react`, `uuid`, `@types/uuid`
  - Install dev dependencies: `fast-check`, `@testing-library/react`, `@testing-library/jest-dom`, `jest`, `jest-environment-jsdom`, `ts-jest`
  - Configure `tailwind.config.ts` with custom green theme: primary `#10b981` (Emerald), secondary `#065f46` (Forest Green), extend colors as `bio-green` and `bio-forest`
  - Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` placeholders
  - Configure `tsconfig.json` with `@/*` path alias pointing to project root
  - Copy `bio 2564.json` from workspace root into `public/data/bio 2564.json`
  - Configure Jest with `jest.config.ts` for TypeScript and jsdom environment
  - _Requirements: 9.1, 9.3, 9.5_

- [x] 2. Supabase database setup
  - Create `supabase/schema.sql` containing the complete SQL setup script from the design document
  - Script must include: `profiles` table, `test_results` table, RLS enable statements, all 5 RLS policies, `handle_new_user()` trigger function, `on_auth_user_created` trigger, and performance indexes
  - Add inline comments to each section of the SQL script for developer clarity
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 6.1, 6.2_

- [x] 3. Core TypeScript types and utility libraries
  - [x] 3.1 Create `lib/types.ts` with all TypeScript interfaces
    - Define `Question`, `UserAnswer`, `ExamSession`, `ExamFilters`, `ExamResult`, `UserProfile`, `TestResult`, `DashboardStats`, `TopicStat` interfaces exactly as specified in the design document
    - _Requirements: 9.3_

  - [x] 3.2 Create `lib/supabase/client.ts` and `lib/supabase/server.ts`
    - `client.ts`: export `createClient()` using `createBrowserClient` from `@supabase/ssr` with env vars
    - `server.ts`: export `createServerSupabaseClient()` using `createServerClient` from `@supabase/ssr` with `cookies()` from `next/headers`
    - _Requirements: 9.5, 6.4_

  - [x] 3.3 Create `lib/questions.ts` with question loading and filtering utilities
    - Import `bio 2564.json` from `@/public/data/bio 2564.json` and cast to `Question[]`
    - Implement `getAllQuestions()`, `getUniqueTopics()`, `getAvailableYears()`, `filterQuestions(filters: ExamFilters)`
    - `getUniqueTopics()` must return sorted unique topics using `Set`
    - `filterQuestions()` must filter by both `year` and `topics` (empty topics array = all topics)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6_

  - [x] 3.4 Write property test for `getUniqueTopics()` (Property 3)
    - **Property 3: Topic Extraction Produces Exactly the Unique Topics**
    - **Validates: Requirements 2.2**
    - Use fast-check to generate arbitrary arrays of `Question`-like objects with varying `topic` fields
    - Assert every topic in input appears exactly once in output, and no extra topics appear
    - Tag: `// Feature: soawn-biology-exam-app, Property 3: Topic Extraction Produces Exactly the Unique Topics`

  - [x] 3.5 Write property test for `filterQuestions()` (Property 4)
    - **Property 4: Topic Filter Returns Only Matching Questions**
    - **Validates: Requirements 2.3**
    - Use fast-check to generate arbitrary topic subsets and question arrays
    - Assert every returned question's `topic` is in the selected topics set
    - Tag: `// Feature: soawn-biology-exam-app, Property 4: Topic Filter Returns Only Matching Questions`

  - [x] 3.6 Create `lib/scoring.ts` with score calculation utility
    - Implement `calculateScore(questions, answers, sessionId, filters)` returning `ExamResult`
    - Count correct answers by comparing `selectedOption` to `question.answer`
    - Compute `percentage` as `Math.round((correct / totalQuestions) * 100)`
    - Handle edge case: `totalQuestions === 0` returns `percentage: 0`
    - _Requirements: 4.1_

  - [x] 3.7 Write property test for `calculateScore()` (Property 9)
    - **Property 9: Score Calculation Correctly Counts Correct Answers**
    - **Validates: Requirements 4.1**
    - Use fast-check to generate arbitrary question/answer pairs with known correct counts
    - Assert `score` equals exact count of matching answers and `percentage` equals `Math.round((score / total) * 100)`
    - Tag: `// Feature: soawn-biology-exam-app, Property 9: Score Calculation Correctly Counts Correct Answers`

  - [x] 3.8 Create `lib/dashboard.ts` with dashboard statistics computation
    - Implement `computeDashboardStats(results: TestResult[]): DashboardStats`
    - Compute `totalAttempts`, `averageScore`, `highestScore`, `latestScore`, `recentResults` (last 10 by `completed_at`), `topicBreakdown` (one entry per unique topic)
    - Handle empty array: return zeroed stats with empty arrays
    - _Requirements: 5.3, 5.4, 5.6_

  - [x] 3.9 Write property test for `computeDashboardStats()` (Property 11)
    - **Property 11: Dashboard Statistics Are Mathematically Correct**
    - **Validates: Requirements 5.3, 5.4, 5.6**
    - Use fast-check to generate non-empty arrays of `TestResult` objects
    - Assert all six invariants: `totalAttempts`, `averageScore`, `highestScore`, `latestScore`, `topicBreakdown` uniqueness, `recentResults` length ≤ 10 and sorted by recency
    - Tag: `// Feature: soawn-biology-exam-app, Property 11: Dashboard Statistics Are Mathematically Correct`

- [x] 4. Checkpoint — Ensure all utility tests pass
  - Run `jest --testPathPattern="lib/"` and confirm all property tests and unit tests pass
  - Ask the user if questions arise before proceeding.

- [x] 5. Authentication implementation
  - [x] 5.1 Create `context/AuthContext.tsx` with `AuthProvider` and `useAuth` hook
    - Implement `AuthContextValue` with `user`, `session`, `loading`, `signOut`
    - Use `supabase.auth.getSession()` on mount and `onAuthStateChange` subscription
    - Export `AuthProvider` and `useAuth`
    - _Requirements: 1.3, 1.7_

  - [x] 5.2 Create `middleware.ts` at project root for protected route enforcement
    - Protect routes: `/dashboard`, `/exam`, `/exam/[sessionId]`, `/results/[sessionId]`
    - Use `createServerSupabaseClient()` to check session; redirect to `/login` if no session
    - Allow public access to `/`, `/login`, and Next.js internals (`/_next/`, `/api/auth/`)
    - _Requirements: 1.6_

  - [x] 5.3 Write property test for protected route redirect logic (Property 2)
    - **Property 2: Protected Routes Redirect Unauthenticated Users**
    - **Validates: Requirements 1.6**
    - Use fast-check to generate arbitrary protected route paths from the defined set
    - Assert that the middleware redirect function returns `/login` for all protected paths when session is null
    - Tag: `// Feature: soawn-biology-exam-app, Property 2: Protected Routes Redirect Unauthenticated Users`

  - [x] 5.4 Create `lib/validation.ts` with client-side auth input validation
    - Implement `validateEmail(email: string): string | null` — returns error message or null
    - Implement `validatePassword(password: string): string | null` — rejects passwords shorter than 8 characters
    - _Requirements: 1.5_

  - [x] 5.5 Write property test for input validation (Property 1)
    - **Property 1: Input Validation Rejects Invalid Credentials**
    - **Validates: Requirements 1.5**
    - Use fast-check to generate invalid email strings (no `@`, no domain) and short passwords (length < 8)
    - Assert both validators return a non-empty error string for all invalid inputs
    - Tag: `// Feature: soawn-biology-exam-app, Property 1: Input Validation Rejects Invalid Credentials`

  - [x] 5.6 Create `components/auth/GoogleOAuthButton.tsx`
    - Button that calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: '/dashboard' } })`
    - Use Lucide icon and bio-green styling
    - _Requirements: 1.1, 1.2_

  - [x] 5.7 Create `components/auth/EmailPasswordForm.tsx`
    - Form with email and password fields, sign-in and sign-up modes
    - Call `validateEmail` and `validatePassword` before submit; display inline error messages
    - On success: call `supabase.auth.signInWithPassword` or `signUp`; redirect to `/dashboard`
    - _Requirements: 1.1, 1.3, 1.4, 1.5_

  - [x] 5.8 Create `components/auth/AuthForm.tsx` composing `GoogleOAuthButton` and `EmailPasswordForm`
    - Render both auth methods with a visual divider
    - _Requirements: 1.1_

  - [x] 5.9 Create `app/login/page.tsx` rendering `AuthForm`
    - Server Component; redirect to `/dashboard` if session already exists
    - _Requirements: 1.1_

- [x] 6. Shared UI components (`components/ui/`)
  - [x] 6.1 Create `components/ui/Button.tsx`
    - Variants: `primary` (bio-green filled), `secondary` (outlined), `ghost` (text only)
    - Sizes: `sm`, `md`, `lg`; support `disabled` and `loading` states
    - _Requirements: 7.1, 7.2_

  - [x] 6.2 Create `components/ui/Card.tsx`
    - Container with `border-radius ≥ 8px`, soft shadow, optional `padding` prop
    - _Requirements: 7.2_

  - [x] 6.3 Create `components/ui/Badge.tsx`
    - Color variants for topic labels and status indicators
    - _Requirements: 7.1_

  - [x] 6.4 Create `components/ui/LoadingSkeleton.tsx` and `components/ui/Spinner.tsx`
    - `LoadingSkeleton`: animated gray pulse block with configurable width/height
    - `Spinner`: circular animated SVG spinner in bio-green
    - _Requirements: 7.5_

  - [x] 6.5 Create `components/ui/Modal.tsx`
    - Accessible dialog with backdrop, title, body, and action buttons
    - Trap focus inside modal; close on Escape key
    - _Requirements: 3.7_

  - [x] 6.6 Create `components/ui/ProgressBar.tsx`
    - Horizontal bar showing `value / max` as percentage fill in bio-green
    - Display numeric label (e.g., "3 / 10")
    - _Requirements: 3.5_

  - [x] 6.7 Create `components/ui/ErrorMessage.tsx`
    - Standardized error display with icon and message text
    - _Requirements: 4.6_

  - [x] 6.8 Create `components/ui/ExamErrorBoundary.tsx`
    - Class component extending `React.Component` with `componentDidCatch`
    - Render fallback UI with "Something went wrong" message and "Go Home" button on error
    - _Requirements: 9.4_

- [x] 7. Zustand exam store
  - [x] 7.1 Create `store/examStore.ts` with full Zustand store implementation
    - State: `session: ExamSession | null`, `results: Map<string, ExamResult>`, `saveError: boolean`
    - Actions: `initSession(filters)`, `setAnswer(questionId, option)`, `navigateTo(index)`, `submitSession()`, `clearSession()`
    - `initSession` calls `filterQuestions(filters)`, generates UUID, builds initial `answers` array with all `selectedOption: null`
    - `submitSession` calls `calculateScore` and stores result in `results` map
    - Use `persist` middleware; only persist `results` (not active session)
    - _Requirements: 3.2, 3.3, 3.4, 9.4_

  - [x] 7.2 Write property test for `setAnswer` state mutation (Property 5)
    - **Property 5: Answer Selection Is Correctly Stored in State**
    - **Validates: Requirements 3.2**
    - Use fast-check to generate arbitrary question IDs and option keys (ก, ข, ค, ง)
    - Assert that after `setAnswer(id, option)`, only the targeted answer changes; all others remain unchanged
    - Tag: `// Feature: soawn-biology-exam-app, Property 5: Answer Selection Is Correctly Stored in State`

  - [x] 7.3 Write property test for navigation answer preservation (Property 6)
    - **Property 6: Navigation Preserves All Previously Set Answers**
    - **Validates: Requirements 3.3, 3.4**
    - Use fast-check to generate sessions with pre-set answers and arbitrary navigation indices
    - Assert that calling `navigateTo(index)` does not modify any element of the `answers` array
    - Tag: `// Feature: soawn-biology-exam-app, Property 6: Navigation Preserves All Previously Set Answers`

  - [x] 7.4 Write property test for Submit button visibility (Property 7)
    - **Property 7: Submit Button Appears Only at the Last Question**
    - **Validates: Requirements 3.6**
    - Use fast-check to generate sessions with N questions and arbitrary `currentIndex` values
    - Assert Submit is shown iff `currentIndex === N - 1`; Next is shown for all other indices
    - Tag: `// Feature: soawn-biology-exam-app, Property 7: Submit Button Appears Only at the Last Question`

- [x] 8. Checkpoint — Ensure store tests pass
  - Run `jest --testPathPattern="store/"` and confirm all property tests pass
  - Ask the user if questions arise before proceeding.

- [x] 9. Exam selection page (`/exam`)
  - [x] 9.1 Create `components/exam/TopicFilter.tsx`
    - Render a checkbox list of all unique topics from `getUniqueTopics()`
    - Support multi-select; emit `onTopicsChange(topics: string[])` callback
    - Show "Select All" / "Clear" toggle buttons
    - _Requirements: 2.2, 2.3_

  - [x] 9.2 Create `components/exam/YearFilter.tsx`
    - Render a dropdown (`<select>`) populated from `getAvailableYears()`
    - Currently locked to 2564; emit `onYearChange(year: number)` callback
    - _Requirements: 2.4, 2.5_

  - [x] 9.3 Create `components/exam/StartExamButton.tsx`
    - Display count of questions matching current filters (e.g., "เริ่มทำข้อสอบ (45 ข้อ)")
    - Disabled when filtered count is 0; show "ไม่พบข้อสอบที่ตรงกับเงื่อนไข" empty state
    - On click: call `examStore.initSession(filters)` and `router.push(/exam/${sessionId})`
    - _Requirements: 2.6, 2.7_

  - [x] 9.4 Create `app/exam/page.tsx` as Server Component
    - Load questions server-side; pass topics and years as props to client components
    - Compose `TopicFilter`, `YearFilter`, `StartExamButton` inside a `Card`
    - _Requirements: 2.1, 2.2_

- [x] 10. Exam interface (`/exam/[sessionId]`)
  - [x] 10.1 Create `components/exam/QuestionImage.tsx`
    - Render `<Image>` from `next/image` using `image_url` from question
    - Show placeholder with alt text on load error (use `onError` handler)
    - _Requirements: 3.8_

  - [x] 10.2 Create `components/exam/AnswerOptions.tsx`
    - Render radio buttons for options ก, ข, ค, ง
    - Highlight selected option in bio-green; support keyboard navigation (Arrow keys, Enter)
    - Emit `onSelect(option: string)` callback; call `examStore.setAnswer` from parent
    - _Requirements: 3.1, 3.2, 7.6_

  - [x] 10.3 Create `components/exam/NavigationButtons.tsx`
    - Render "ย้อนกลับ" (Back) button — disabled on first question
    - Render "ถัดไป" (Next) button when `currentIndex < N - 1`
    - Render "ส่งข้อสอบ" (Submit) button when `currentIndex === N - 1`
    - On Submit click: check for unanswered questions; if any, open `Modal` with count
    - _Requirements: 3.3, 3.4, 3.6, 3.7_

  - [x] 10.4 Create `components/exam/QuestionCard.tsx`
    - Display question number, question text, optional `QuestionImage`, and `AnswerOptions`
    - Use `Card` component with bio-green accent border on left side
    - _Requirements: 3.1, 3.8_

  - [x] 10.5 Create `app/exam/[sessionId]/page.tsx` as Client Component
    - Read `sessionId` from params; look up session in `examStore`
    - If no session found: redirect to `/exam`
    - Render `ProgressBar`, `QuestionCard`, `NavigationButtons` wrapped in `ExamErrorBoundary`
    - On confirmed submit: call `examStore.submitSession()`, save to Supabase, navigate to `/results/[sessionId]`
    - If Supabase save fails: set `saveError: true` in store, still navigate to results
    - _Requirements: 3.1, 3.5, 3.6, 3.7, 4.3, 4.6_

  - [x] 10.6 Write property test for unanswered question confirmation (Property 8)
    - **Property 8: Unanswered Questions Trigger Confirmation Before Submit**
    - **Validates: Requirements 3.7**
    - Use fast-check to generate sessions where at least one answer has `selectedOption === null`
    - Assert that the submit handler opens the confirmation modal and does not call `submitSession` directly
    - Tag: `// Feature: soawn-biology-exam-app, Property 8: Unanswered Questions Trigger Confirmation Before Submit`

- [x] 11. Results page (`/results/[sessionId]`)
  - [x] 11.1 Create `components/exam/ScoreSummary.tsx`
    - Display score (e.g., "75 / 100"), percentage, topic, and date
    - Color-code percentage: green ≥ 70%, yellow 50–69%, red < 50%
    - Show save-failure warning banner if `examStore.saveError === true`
    - _Requirements: 4.2, 4.6_

  - [x] 11.2 Create `components/exam/ReviewItem.tsx`
    - Display question text, user's selected option (highlighted red if wrong), correct answer (highlighted green)
    - Show `note` field content when user answered incorrectly and `note` is present
    - _Requirements: 4.4, 4.5_

  - [x] 11.3 Create `components/exam/ReviewList.tsx`
    - Render a `ReviewItem` for every question in the result (exactly N items)
    - _Requirements: 4.4_

  - [x] 11.4 Create `app/results/[sessionId]/page.tsx` as Client Component
    - Read result from `examStore.results` by `sessionId`; redirect to `/exam` if not found
    - Render `ScoreSummary`, `ReviewList`, and action buttons: "ทำข้อสอบอีกครั้ง" → `/exam`, "กลับหน้าหลัก" → `/dashboard`
    - _Requirements: 4.2, 4.7_

  - [x] 11.5 Write property test for results review completeness (Property 10)
    - **Property 10: Results Review Is Complete and Shows Notes for Wrong Answers**
    - **Validates: Requirements 4.4, 4.5**
    - Use fast-check to generate arbitrary `ExamResult` objects with N questions
    - Assert `ReviewList` renders exactly N `ReviewItem` components
    - Assert that for each wrong answer where `note` is non-empty, the note text is present in the rendered output
    - Tag: `// Feature: soawn-biology-exam-app, Property 10: Results Review Is Complete and Shows Notes for Wrong Answers`

- [x] 12. Dashboard page (`/dashboard`)
  - [x] 12.1 Create `components/dashboard/StatsCards.tsx`
    - Render four stat cards: Total Attempts, Average Score, Highest Score, Latest Score
    - Use `Card` and `Badge` components; show `LoadingSkeleton` while fetching
    - _Requirements: 5.3_

  - [x] 12.2 Create `components/dashboard/ScoreLineChart.tsx`
    - Use Recharts `LineChart` with `Line`, `XAxis` (date), `YAxis` (percentage 0–100), `Tooltip`, `ResponsiveContainer`
    - Plot score percentage over time from `recentResults`
    - _Requirements: 5.2_

  - [x] 12.3 Create `components/dashboard/TopicBreakdown.tsx`
    - Render a table or bar chart showing average score per topic from `topicBreakdown`
    - Use Recharts `BarChart` or an HTML table with `Badge` for topic names
    - _Requirements: 5.4_

  - [x] 12.4 Create `components/dashboard/RecentHistory.tsx`
    - Render a list of the last 10 test results with date, topic, score, and percentage
    - Each row links to `/results/[sessionId]` if session data is available in store
    - _Requirements: 5.6_

  - [x] 12.5 Create `app/dashboard/page.tsx` as Server Component
    - Fetch all `test_results` for the authenticated user from Supabase using `createServerSupabaseClient()`
    - Pass results to `computeDashboardStats()`; render all dashboard components
    - Show empty state with "เริ่มทำข้อสอบ" CTA button when `totalAttempts === 0`
    - _Requirements: 5.1, 5.5_

- [x] 13. Landing page (`/`)
  - Create `app/page.tsx` as the public landing page
  - Display app name, tagline, and two CTAs: "เริ่มทำข้อสอบ" (→ `/exam` if logged in, else `/login`) and "ดู Dashboard" (→ `/dashboard`)
  - Use Lucide icons (DNA, Microscope, Leaf) as decorative elements
  - Show brief feature highlights using `Card` components
  - _Requirements: 7.1, 7.4_

- [x] 14. Root layout and global wiring
  - Update `app/layout.tsx` to wrap the app in `AuthProvider`
  - Apply global Tailwind base styles and bio-green CSS variables
  - Add `<meta>` tags for viewport and charset
  - Ensure `ExamErrorBoundary` is available for wrapping exam routes
  - _Requirements: 9.1, 9.4_

- [x] 15. Checkpoint — Full integration test
  - Run the full Jest test suite: `jest --runInBand`
  - Verify all 11 property tests pass (Properties 1–11)
  - Verify all unit tests pass
  - Fix any TypeScript compilation errors: `tsc --noEmit`
  - Ask the user if questions arise before proceeding.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints (tasks 4, 8, 15) ensure incremental validation before moving to the next phase
- Property tests validate universal correctness properties using fast-check (minimum 100 iterations each)
- Unit tests validate specific examples and edge cases
- The `bio 2564.json` file must be copied to `public/data/` so Next.js can serve it; the filename with a space is handled by the import path in `lib/questions.ts`
- Supabase save failures (Requirement 4.6) must never block navigation to the results page — always navigate, then show the warning banner
- The `results` map in Zustand is persisted to `localStorage` so users can revisit past results within the same browser session
