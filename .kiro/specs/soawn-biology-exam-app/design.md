# Design Document: สอวน. Biology Exam Practice App

## Overview

ระบบ Full-stack Web Application สำหรับฝึกทำข้อสอบ สอวน. ชีววิทยา สร้างด้วย Next.js 14 (App Router), TypeScript, Tailwind CSS และ Supabase เป็น Backend/Database พร้อม Authentication ผ่าน Google OAuth และ Email/Password

แอปพลิเคชันนี้ช่วยให้นักเรียนสามารถ:
- เลือกทำข้อสอบตามหัวข้อ (Topic) และปี
- ทำข้อสอบแบบ Interactive ทีละข้อ
- ดูผลคะแนนพร้อมเฉลยทันทีหลังส่ง
- ติดตามพัฒนาการผ่าน Dashboard ที่มีกราฟและสถิติ

---

## Architecture

### System Architecture Overview

```mermaid
graph TB
    subgraph Client["Client (Browser)"]
        NextApp["Next.js App Router"]
        ReactCtx["React Context / Zustand"]
        Recharts["Recharts (Charts)"]
    end

    subgraph Supabase["Supabase Backend"]
        SupaAuth["Supabase Auth\n(Google OAuth + Email/Password)"]
        SupaDB["PostgreSQL Database\n(profiles + test_results)"]
        RLS["Row Level Security Policies"]
    end

    subgraph DataLayer["Data Layer"]
        JSONFile["bio 2564.json\n(Question Bank)"]
    end

    NextApp -->|"Auth calls (anon key)"| SupaAuth
    NextApp -->|"DB queries (anon key + RLS)"| SupaDB
    SupaDB --> RLS
    SupaAuth -->|"Trigger: create profile"| SupaDB
    NextApp -->|"import at build/runtime"| JSONFile
```

### Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | Server Components, file-based routing, built-in optimization |
| Language | TypeScript | Type safety, better DX, required by spec |
| Styling | Tailwind CSS | Utility-first, rapid UI development |
| Database & Auth | Supabase | PostgreSQL + Auth + RLS in one platform |
| Charts | Recharts | React-native, lightweight, good TypeScript support |
| Icons | Lucide React | Consistent icon set with biology-relevant icons |
| State Management | Zustand | Lightweight, minimal boilerplate for exam state |
| Question Data | JSON file (`bio 2564.json`) | Static data, loaded at build time or server-side |

### Routing Structure

```
app/
├── page.tsx                    # / — Landing page
├── login/
│   └── page.tsx                # /login — Auth page
├── dashboard/
│   └── page.tsx                # /dashboard — Progress dashboard
├── exam/
│   ├── page.tsx                # /exam — Exam selection/filter
│   └── [sessionId]/
│       └── page.tsx            # /exam/[sessionId] — Active exam
└── results/
    └── [sessionId]/
        └── page.tsx            # /results/[sessionId] — Results & review
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant Guest
    participant NextApp
    participant SupaAuth
    participant DB

    Guest->>NextApp: Visit protected route
    NextApp->>SupaAuth: Check session (getSession)
    SupaAuth-->>NextApp: No session
    NextApp-->>Guest: Redirect to /login

    Guest->>NextApp: Click "Login with Google"
    NextApp->>SupaAuth: signInWithOAuth({ provider: 'google' })
    SupaAuth->>Guest: Redirect to Google OAuth
    Guest->>SupaAuth: Authorize
    SupaAuth->>DB: Trigger: insert into profiles
    SupaAuth-->>NextApp: Session + user data
    NextApp-->>Guest: Redirect to /dashboard
```

---

## Components and Interfaces

### Component Hierarchy

```
app/
├── layout.tsx                          # Root layout (AuthProvider, theme)
├── (auth)/
│   └── login/
│       └── page.tsx
│           └── AuthForm                # components/auth/AuthForm.tsx
│               ├── GoogleOAuthButton   # components/auth/GoogleOAuthButton.tsx
│               └── EmailPasswordForm  # components/auth/EmailPasswordForm.tsx
├── dashboard/
│   └── page.tsx
│       └── DashboardPage
│           ├── StatsCards             # components/dashboard/StatsCards.tsx
│           ├── ScoreLineChart         # components/dashboard/ScoreLineChart.tsx
│           ├── TopicBreakdown         # components/dashboard/TopicBreakdown.tsx
│           └── RecentHistory          # components/dashboard/RecentHistory.tsx
├── exam/
│   ├── page.tsx
│   │   └── ExamSelector
│   │       ├── TopicFilter            # components/exam/TopicFilter.tsx
│   │       ├── YearFilter             # components/exam/YearFilter.tsx
│   │       └── StartExamButton        # components/exam/StartExamButton.tsx
│   └── [sessionId]/
│       └── page.tsx
│           └── ExamInterface
│               ├── ProgressBar        # components/exam/ProgressBar.tsx
│               ├── QuestionCard       # components/exam/QuestionCard.tsx
│               │   ├── QuestionImage  # components/exam/QuestionImage.tsx
│               │   └── AnswerOptions  # components/exam/AnswerOptions.tsx
│               └── NavigationButtons  # components/exam/NavigationButtons.tsx
└── results/
    └── [sessionId]/
        └── page.tsx
            └── ResultsPage
                ├── ScoreSummary       # components/exam/ScoreSummary.tsx
                └── ReviewList         # components/exam/ReviewList.tsx
                    └── ReviewItem     # components/exam/ReviewItem.tsx
```

### Shared UI Components (`components/ui/`)

| Component | Purpose |
|---|---|
| `Button.tsx` | Reusable button with variants (primary, secondary, ghost) |
| `Card.tsx` | Card container with bio-green theme, rounded corners, soft shadow |
| `Badge.tsx` | Topic/status badges |
| `LoadingSkeleton.tsx` | Skeleton loaders for async content |
| `Spinner.tsx` | Loading spinner |
| `Modal.tsx` | Confirmation dialogs (e.g., submit with unanswered questions) |
| `ProgressBar.tsx` | Horizontal progress indicator |
| `ErrorMessage.tsx` | Standardized error display |

---

## Data Models

### TypeScript Interfaces

```typescript
// lib/types.ts

/** A single exam question from bio 2564.json */
export interface Question {
  id: number;
  year: number;
  topic: string;
  question: string;
  options: Record<string, string>; // e.g. { "ก": "...", "ข": "...", "ค": "...", "ง": "..." }
  answer: string;                  // e.g. "ก"
  image_url?: string;
  note?: string;
}

/** User's answer for a single question during an exam session */
export interface UserAnswer {
  questionId: number;
  selectedOption: string | null;   // null = unanswered
}

/** In-memory exam session state (managed by Zustand) */
export interface ExamSession {
  sessionId: string;               // UUID generated on session start
  questions: Question[];
  answers: UserAnswer[];
  currentIndex: number;
  startedAt: Date;
  submittedAt?: Date;
  filters: ExamFilters;
}

/** Filter criteria for selecting questions */
export interface ExamFilters {
  topics: string[];                // empty = all topics
  year: number;                    // currently locked to 2564
}

/** Computed result after exam submission */
export interface ExamResult {
  sessionId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  topic: string;                   // comma-joined topics or "All Topics"
  year: number;
  completedAt: Date;
  answers: UserAnswer[];
  questions: Question[];
}

/** Row in Supabase `profiles` table */
export interface UserProfile {
  id: string;                      // UUID, matches auth.users.id
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;              // ISO timestamp
}

/** Row in Supabase `test_results` table */
export interface TestResult {
  id: string;                      // UUID
  user_id: string;                 // FK → profiles.id
  score: number;
  total_questions: number;
  topic: string | null;
  year: number | null;
  completed_at: string;            // ISO timestamp
}

/** Derived stats for Dashboard display */
export interface DashboardStats {
  totalAttempts: number;
  averageScore: number;            // percentage
  highestScore: number;            // percentage
  latestScore: number;             // percentage
  recentResults: TestResult[];     // last 10
  topicBreakdown: TopicStat[];
}

export interface TopicStat {
  topic: string;
  attempts: number;
  averageScore: number;
}
```

### JSON Data Structure (`bio 2564.json`)

The question bank file contains an array of `Question` objects. Key observations from the data:

- **100 questions** for year 2564
- **Topics** include: Cell Biology, Cell Metabolism, Genetics, Evolution, Ecology, Plant Physiology, Animal Anatomy, Molecular Genetics, DNA Technology, Taxonomy, Diversity of Life, Biochemistry, Animal Behavior, Animal Development
- **Options** use Thai letters: ก, ข, ค, ง
- **image_url** is present on some questions (e.g., `"page2_graph.png"`)
- **note** field is present on most questions for explanations

---

## Database Schema

### SQL Setup Script for Supabase

```sql
-- ============================================================
-- STEP 1: Create Tables
-- ============================================================

-- profiles table: extends Supabase auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- test_results table: stores each exam attempt
CREATE TABLE IF NOT EXISTS public.test_results (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score            INTEGER NOT NULL,
  total_questions  INTEGER NOT NULL,
  topic            TEXT,
  year             INTEGER,
  completed_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- STEP 2: Enable Row Level Security
-- ============================================================

ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_results ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 3: RLS Policies for `profiles`
-- ============================================================

-- Users can read their own profile
CREATE POLICY "profiles: select own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles: update own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- STEP 4: RLS Policies for `test_results`
-- ============================================================

-- Users can read their own results
CREATE POLICY "test_results: select own"
  ON public.test_results FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own results
CREATE POLICY "test_results: insert own"
  ON public.test_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own results
CREATE POLICY "test_results: delete own"
  ON public.test_results FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- STEP 5: Auto-create profile on user signup (Database Trigger)
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- STEP 6: Indexes for performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_test_results_user_id
  ON public.test_results(user_id);

CREATE INDEX IF NOT EXISTS idx_test_results_completed_at
  ON public.test_results(completed_at DESC);
```

---

## API / Data Flow Design

### Data Flow: Loading Questions

```mermaid
sequenceDiagram
    participant User
    participant ExamPage as /exam (Server Component)
    participant JSONLoader as lib/questions.ts
    participant ExamSelector

    User->>ExamPage: GET /exam
    ExamPage->>JSONLoader: loadQuestions()
    JSONLoader-->>ExamPage: Question[] (100 items)
    ExamPage->>ExamSelector: topics = extractUniqueTopics(questions)
    ExamSelector-->>User: Render filter UI with topic list
```

### Data Flow: Starting an Exam Session

```mermaid
sequenceDiagram
    participant User
    participant ExamSelector
    participant ZustandStore as Exam Store (Zustand)
    participant Router

    User->>ExamSelector: Select topics + click Start
    ExamSelector->>ZustandStore: initSession({ questions: filtered, filters })
    ZustandStore-->>ExamSelector: sessionId (UUID)
    ExamSelector->>Router: push(/exam/[sessionId])
    Router-->>User: Render ExamInterface
```

### Data Flow: Submitting an Exam

```mermaid
sequenceDiagram
    participant User
    participant ExamInterface
    participant ZustandStore
    participant ScoreCalc as lib/scoring.ts
    participant SupabaseClient
    participant Router

    User->>ExamInterface: Click "ส่งข้อสอบ"
    ExamInterface->>ZustandStore: submitSession()
    ZustandStore->>ScoreCalc: calculateScore(questions, answers)
    ScoreCalc-->>ZustandStore: { score, total, percentage }
    ZustandStore->>SupabaseClient: insert into test_results
    SupabaseClient-->>ZustandStore: success | error
    ZustandStore->>Router: push(/results/[sessionId])
    Router-->>User: Render ResultsPage
```

### Supabase Client Setup

```typescript
// lib/supabase/client.ts — Browser client (uses anon key)
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// lib/supabase/server.ts — Server Component client
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createServerSupabaseClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: ... } }
  )
}
```

### Question Loading Utility

```typescript
// lib/questions.ts
import questionsData from '@/public/data/bio 2564.json'
import type { Question, ExamFilters } from './types'

const allQuestions: Question[] = questionsData as Question[]

export function getAllQuestions(): Question[] {
  return allQuestions
}

export function getUniqueTopics(): string[] {
  return [...new Set(allQuestions.map(q => q.topic))].sort()
}

export function getAvailableYears(): number[] {
  return [...new Set(allQuestions.map(q => q.year))].sort()
}

export function filterQuestions(filters: ExamFilters): Question[] {
  return allQuestions.filter(q => {
    const yearMatch = q.year === filters.year
    const topicMatch = filters.topics.length === 0 || filters.topics.includes(q.topic)
    return yearMatch && topicMatch
  })
}
```

### Scoring Utility

```typescript
// lib/scoring.ts
import type { Question, UserAnswer, ExamResult } from './types'

export function calculateScore(
  questions: Question[],
  answers: UserAnswer[],
  sessionId: string,
  filters: { topics: string[]; year: number }
): ExamResult {
  const answerMap = new Map(answers.map(a => [a.questionId, a.selectedOption]))
  
  let correct = 0
  for (const q of questions) {
    if (answerMap.get(q.id) === q.answer) correct++
  }

  const topic = filters.topics.length === 0
    ? 'All Topics'
    : filters.topics.join(', ')

  return {
    sessionId,
    score: correct,
    totalQuestions: questions.length,
    percentage: questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0,
    topic,
    year: filters.year,
    completedAt: new Date(),
    answers,
    questions,
  }
}
```

---

## State Management

### Zustand Exam Store

```typescript
// store/examStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ExamSession, UserAnswer, ExamFilters, Question } from '@/lib/types'
import { filterQuestions } from '@/lib/questions'
import { v4 as uuidv4 } from 'uuid'

interface ExamStore {
  // State
  session: ExamSession | null
  results: Map<string, ExamResult>  // sessionId → result

  // Actions
  initSession: (filters: ExamFilters) => string   // returns sessionId
  setAnswer: (questionId: number, option: string) => void
  navigateTo: (index: number) => void
  submitSession: () => ExamResult | null
  clearSession: () => void
}

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      session: null,
      results: new Map(),

      initSession: (filters) => {
        const questions = filterQuestions(filters)
        const sessionId = uuidv4()
        const session: ExamSession = {
          sessionId,
          questions,
          answers: questions.map(q => ({ questionId: q.id, selectedOption: null })),
          currentIndex: 0,
          startedAt: new Date(),
          filters,
        }
        set({ session })
        return sessionId
      },

      setAnswer: (questionId, option) => {
        const { session } = get()
        if (!session) return
        const answers = session.answers.map(a =>
          a.questionId === questionId ? { ...a, selectedOption: option } : a
        )
        set({ session: { ...session, answers } })
      },

      navigateTo: (index) => {
        const { session } = get()
        if (!session) return
        set({ session: { ...session, currentIndex: index } })
      },

      submitSession: () => {
        const { session } = get()
        if (!session) return null
        const result = calculateScore(session.questions, session.answers, session.sessionId, session.filters)
        set(state => ({
          session: { ...session, submittedAt: new Date() },
          results: new Map(state.results).set(session.sessionId, result),
        }))
        return result
      },

      clearSession: () => set({ session: null }),
    }),
    { name: 'exam-store', partialize: (state) => ({ results: state.results }) }
  )
)
```

### Auth Context

```typescript
// context/AuthContext.tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

interface AuthContextValue {
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({ ... })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

---

## Error Handling

### Error Categories and Strategies

| Error Type | Scenario | Strategy |
|---|---|---|
| Auth errors | Invalid credentials, OAuth failure | Display inline error message in AuthForm |
| Validation errors | Empty email, short password | Client-side validation before submit |
| Network errors | Supabase unreachable | Show toast notification, retry button |
| Save failure | `test_results` insert fails | Show warning banner, keep results visible in UI |
| Missing session | User navigates to `/exam/[id]` with no active session | Redirect to `/exam` |
| Empty filter result | No questions match selected filters | Show empty state with "No questions found" message |
| Image load failure | `image_url` asset not found | Show placeholder with alt text |
| RLS rejection | Unauthorized data access attempt | Supabase returns 403; show generic error, log to console |

### Error Boundary

A React Error Boundary wraps the exam interface to catch unexpected runtime errors and display a recovery UI instead of a blank screen.

```typescript
// components/ui/ExamErrorBoundary.tsx
'use client'
export class ExamErrorBoundary extends React.Component<...> {
  // Catches render errors, shows "Something went wrong" with a "Go Home" button
}
```

### Save Failure Handling (Requirement 4.6)

```typescript
// In submitSession flow
try {
  await supabase.from('test_results').insert({ ... })
} catch (error) {
  // Do NOT block navigation to results page
  // Set a flag in store: saveError = true
  // ResultsPage reads this flag and shows a warning banner
  console.error('Failed to save result:', error)
  set({ saveError: true })
}
// Always navigate to results regardless
router.push(`/results/${sessionId}`)
```

---

## Testing Strategy

### Overview

This feature involves a mix of pure business logic (scoring, filtering) and UI/integration concerns (auth, database, rendering). The testing approach uses:

- **Property-based tests** for the pure logic functions (scoring, filtering, data transformation)
- **Unit tests** for specific component behavior and edge cases
- **Integration tests** for Supabase interactions (with a test database or mocks)

### Property-Based Testing Library

**fast-check** (TypeScript-native, excellent Next.js/Jest compatibility)

```bash
npm install --save-dev fast-check
```

Each property test runs a minimum of **100 iterations**.

### Unit Tests

Focus areas:
- `lib/scoring.ts` — score calculation with known inputs
- `lib/questions.ts` — filter logic with specific topic/year combinations
- `components/exam/AnswerOptions.tsx` — radio button selection behavior
- `components/exam/NavigationButtons.tsx` — Next/Back/Submit button visibility rules
- Auth redirect middleware — unauthenticated users redirected to `/login`

### Integration Tests

Focus areas:
- Supabase `test_results` insert with valid user session
- RLS policy enforcement (attempt to read another user's data returns empty)
- Auth trigger: profile row created after signup

### Test File Structure

```
__tests__/
├── lib/
│   ├── scoring.test.ts          # Unit + property tests
│   ├── questions.test.ts        # Unit + property tests
│   └── scoring.property.test.ts # Property-based tests
├── components/
│   ├── exam/
│   │   ├── AnswerOptions.test.tsx
│   │   └── NavigationButtons.test.tsx
│   └── dashboard/
│       └── StatsCards.test.tsx
└── integration/
    ├── supabase-results.test.ts
    └── rls-policies.test.ts
```

### Property Test Tag Format

Each property test is tagged with a comment:
```typescript
// Feature: soawn-biology-exam-app, Property N: <property_text>
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Input Validation Rejects Invalid Credentials

*For any* string that is not a valid email format, or any password string shorter than 8 characters, the client-side validation function SHALL reject the input and return a non-empty error message.

**Validates: Requirements 1.5**

---

### Property 2: Protected Routes Redirect Unauthenticated Users

*For any* route path that requires authentication (i.e., `/dashboard`, `/exam`, `/exam/[sessionId]`, `/results/[sessionId]`), accessing it without an active session SHALL result in a redirect to `/login`.

**Validates: Requirements 1.6**

---

### Property 3: Topic Extraction Produces Exactly the Unique Topics

*For any* array of questions, `getUniqueTopics()` SHALL return a list where every topic that appears in the input appears exactly once in the output, and no topic appears in the output that is not present in the input.

**Validates: Requirements 2.2**

---

### Property 4: Topic Filter Returns Only Matching Questions

*For any* non-empty set of selected topics and any question dataset, `filterQuestions()` SHALL return only questions whose `topic` field is contained in the selected topics set. No question with a non-matching topic shall appear in the result.

**Validates: Requirements 2.3**

---

### Property 5: Answer Selection Is Correctly Stored in State

*For any* exam session with N questions, and for any valid question ID and any valid option key (ก, ข, ค, ง), calling `setAnswer(questionId, option)` SHALL result in the answers array having `selectedOption === option` for that question ID, while all other answers remain unchanged.

**Validates: Requirements 3.2**

---

### Property 6: Navigation Preserves All Previously Set Answers

*For any* exam session where answers have been set for multiple questions, navigating forward or backward to any question index SHALL preserve all previously set answers — no answer shall be cleared or modified by a navigation action alone.

**Validates: Requirements 3.3, 3.4**

---

### Property 7: Submit Button Appears Only at the Last Question

*For any* exam session with N questions, the Submit button SHALL be visible if and only if `currentIndex === N - 1`. For all other indices, the Next button SHALL be shown instead.

**Validates: Requirements 3.6**

---

### Property 8: Unanswered Questions Trigger Confirmation Before Submit

*For any* exam session where at least one question has `selectedOption === null`, attempting to submit SHALL display a confirmation dialog that includes the count of unanswered questions. The exam SHALL NOT be submitted without user confirmation.

**Validates: Requirements 3.7**

---

### Property 9: Score Calculation Correctly Counts Correct Answers

*For any* array of questions and a corresponding array of user answers, `calculateScore()` SHALL return a `score` equal to the exact count of answers where `selectedOption === question.answer`, and a `percentage` equal to `Math.round((score / totalQuestions) * 100)`.

**Validates: Requirements 4.1**

---

### Property 10: Results Review Is Complete and Shows Notes for Wrong Answers

*For any* exam result with N questions, the results review page SHALL render exactly N review items. For each item where the user's answer does not match the correct answer and the question has a `note` field, the note text SHALL be visible in that review item.

**Validates: Requirements 4.4, 4.5**

---

### Property 11: Dashboard Statistics Are Mathematically Correct

*For any* non-empty array of test results, `computeDashboardStats()` SHALL return:
- `totalAttempts` equal to the array length
- `averageScore` equal to the mean of all score percentages
- `highestScore` equal to the maximum score percentage in the array
- `latestScore` equal to the score percentage of the result with the most recent `completed_at`
- `topicBreakdown` containing exactly one entry per unique topic present in the results
- `recentResults` containing at most 10 items, being the 10 most recent by `completed_at`

**Validates: Requirements 5.3, 5.4, 5.6**
