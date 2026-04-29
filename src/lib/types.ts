// Shared TypeScript types for the TaskFlow application

export interface User {
  id: string;
  username: string;
  email: string;
  display_name: string;
  role: 'admin' | 'user';
  avatar_url: string | null;
  created_at: string;
  last_login: string | null;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  category_id: string;
  priority: 'high' | 'medium' | 'low';
  estimated_minutes: number;
  is_recurring: boolean;
  specific_date: string | null;
  notes: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  category_name?: string;
  category_color?: string;
  category_icon?: string;
}

export interface TaskLog {
  id: string;
  user_id: string;
  task_id: string;
  date: string;
  status: 'pending' | 'completed' | 'skipped';
  completed_at: string | null;
  time_spent_minutes: number | null;
  notes: string | null;
  created_at: string;
  // Joined fields
  task_title?: string;
  task_priority?: string;
  category_name?: string;
  category_color?: string;
}

export interface DailyProgress {
  date: string;
  total: number;
  completed: number;
  skipped: number;
  pending: number;
  percentage: number;
}

export interface CategoryProgress {
  category_id: string;
  category_name: string;
  category_color: string;
  total: number;
  completed: number;
  percentage: number;
}

export interface PriorityProgress {
  priority: string;
  total: number;
  completed: number;
  percentage: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastCompletionDate: string | null;
}

export interface ProductivityScore {
  score: number;
  level: string;
  breakdown: {
    completionRate: number;
    consistency: number;
    priorityFocus: number;
    streakBonus: number;
  };
}

export interface SmartInsight {
  type: 'positive' | 'negative' | 'neutral' | 'suggestion';
  icon: string;
  message: string;
  detail?: string;
}

export interface AnalyticsSummary {
  dailyProgress: DailyProgress[];
  categoryProgress: CategoryProgress[];
  priorityProgress: PriorityProgress[];
  streak: StreakInfo;
  productivityScore: ProductivityScore;
  insights: SmartInsight[];
  weeklyTrend: { week: string; percentage: number }[];
  monthlyTrend: { month: string; percentage: number }[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
