import type { IconName } from './components/common/Icon';

export type Level = 'High School' | 'Undergraduate' | 'Postgraduate' | 'Professional';

export interface Course {
  id: string;
  name: string;
  description: string;
  level: Level;
  icon: IconName;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string; // e.g. "15 hours"
  topics: string[];
}

export interface SubjectProgress {
  name: string;
  progress: number;
  color: string;
}

export interface HeatmapData {
  date: string;
  count: number;
}

export interface StudyGoal {
  id:string;
  description: string;
  completed: boolean;
}

export interface DashboardData {
  progress: SubjectProgress[];
  heatmap: HeatmapData[];
  goals: StudyGoal[];
  flashcardsReviewed: number;
  quizzesTaken: number;
  averageScore: number;
  recommendedCourses: Course[];
}

export interface Flashcard {
  id: string;
  term: string;
  definition: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface StudySet {
  id: string;
  title: string;
  subject: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export interface Chapter {
    id: string;
    title: string;
    studySets: StudySet[];
}

export interface SubjectSyllabus {
    id: string;
    name: string;
    chapters: Chapter[];
}


export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  degree: Level;
}

export interface Notification {
  id: string;
  text: string;
  read: boolean;
  timestamp: string; // ISO string
}

export interface UploadHistoryItem {
  id: string;
  fileName: string;
  timestamp: string; // ISO string
  summary: string;
}

export interface LeaderboardEntry {
    rank: number;
    name: string;
    score: number;
    time: string; // e.g., "1m 23s"
    isUser: boolean;
}

export interface UserCommunityStats {
    rank: number | null;
    score: number | null;
    streak: number;
    lastCompletionDate: string | null;
    quizCompleted: boolean;
    flashcardsCompleted: boolean;
}

export interface CommunityChallenge {
    date: string; // YYYY-MM-DD
    level: Level;
    flashcards: Flashcard[];
    quiz: QuizQuestion[];
    leaderboard: LeaderboardEntry[];
    userStats: UserCommunityStats;
}