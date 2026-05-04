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
