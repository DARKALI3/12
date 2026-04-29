import { getDb } from './db';
import type { DailyProgress, CategoryProgress, PriorityProgress, StreakInfo, ProductivityScore, SmartInsight, AnalyticsSummary } from './types';

export function getDailyProgress(userId: string, days: number = 30): DailyProgress[] {
  const db = getDb();
  const results = db.prepare(`
    SELECT 
      date,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'skipped' THEN 1 ELSE 0 END) as skipped,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
    FROM task_logs
    WHERE user_id = ? AND date >= date('now', '-' || ? || ' days')
    GROUP BY date
    ORDER BY date ASC
  `).all(userId, days) as Array<{ date: string; total: number; completed: number; skipped: number; pending: number }>;

  return results.map(r => ({
    ...r,
    percentage: r.total > 0 ? Math.round((r.completed / r.total) * 100) : 0,
  }));
}

export function getCategoryProgress(userId: string, days: number = 30): CategoryProgress[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      c.id as category_id,
      c.name as category_name,
      c.color as category_color,
      COUNT(tl.id) as total,
      SUM(CASE WHEN tl.status = 'completed' THEN 1 ELSE 0 END) as completed,
      ROUND(SUM(CASE WHEN tl.status = 'completed' THEN 1.0 ELSE 0 END) / COUNT(tl.id) * 100) as percentage
    FROM task_logs tl
    JOIN tasks t ON tl.task_id = t.id
    JOIN categories c ON t.category_id = c.id
    WHERE tl.user_id = ? AND tl.date >= date('now', '-' || ? || ' days')
    GROUP BY c.id
    ORDER BY percentage DESC
  `).all(userId, days) as CategoryProgress[];
}

export function getPriorityProgress(userId: string, days: number = 30): PriorityProgress[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      t.priority,
      COUNT(tl.id) as total,
      SUM(CASE WHEN tl.status = 'completed' THEN 1 ELSE 0 END) as completed,
      ROUND(SUM(CASE WHEN tl.status = 'completed' THEN 1.0 ELSE 0 END) / COUNT(tl.id) * 100) as percentage
    FROM task_logs tl
    JOIN tasks t ON tl.task_id = t.id
    WHERE tl.user_id = ? AND tl.date >= date('now', '-' || ? || ' days')
    GROUP BY t.priority
    ORDER BY 
      CASE t.priority 
        WHEN 'high' THEN 1 
        WHEN 'medium' THEN 2 
        WHEN 'low' THEN 3 
      END
  `).all(userId, days) as PriorityProgress[];
}

export function getStreak(userId: string): StreakInfo {
  const db = getDb();
  
  // Get daily completion percentages going back
  const dailyStats = db.prepare(`
    SELECT 
      date,
      ROUND(SUM(CASE WHEN status = 'completed' THEN 1.0 ELSE 0 END) / COUNT(*) * 100) as pct
    FROM task_logs
    WHERE user_id = ?
    GROUP BY date
    ORDER BY date DESC
  `).all(userId) as Array<{ date: string; pct: number }>;

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let lastCompletionDate: string | null = null;

  // Consider 50%+ completion as "completing the day"
  for (let i = 0; i < dailyStats.length; i++) {
    const stat = dailyStats[i];
    if (stat.pct >= 50) {
      tempStreak++;
      if (i === 0 || (i <= 1 && currentStreak === 0)) {
        currentStreak = tempStreak;
      }
      if (!lastCompletionDate) lastCompletionDate = stat.date;
    } else {
      if (i === 0) currentStreak = 0;
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 0;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  return { currentStreak, longestStreak, lastCompletionDate };
}

export function getProductivityScore(userId: string): ProductivityScore {
  const dailyProgress = getDailyProgress(userId, 30);
  const streak = getStreak(userId);
  const priorityProgress = getPriorityProgress(userId, 30);

  // Completion rate (0-40 points)
  const avgCompletion = dailyProgress.length > 0
    ? dailyProgress.reduce((sum, d) => sum + d.percentage, 0) / dailyProgress.length
    : 0;
  const completionRate = Math.round(avgCompletion * 0.4);

  // Consistency - low variance = better (0-25 points)
  const percentages = dailyProgress.map(d => d.percentage);
  const mean = percentages.reduce((a, b) => a + b, 0) / (percentages.length || 1);
  const variance = percentages.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / (percentages.length || 1);
  const stdDev = Math.sqrt(variance);
  const consistency = Math.max(0, Math.round(25 - (stdDev / 4)));

  // Priority focus - completing high priority tasks (0-20 points)
  const highPriority = priorityProgress.find(p => p.priority === 'high');
  const priorityFocus = highPriority ? Math.round(highPriority.percentage * 0.2) : 0;

  // Streak bonus (0-15 points)
  const streakBonus = Math.min(15, streak.currentStreak * 2);

  const score = completionRate + consistency + priorityFocus + streakBonus;

  let level = 'Beginner';
  if (score >= 80) level = 'Elite Performer';
  else if (score >= 65) level = 'Power User';
  else if (score >= 50) level = 'Consistent';
  else if (score >= 35) level = 'Rising Star';
  else if (score >= 20) level = 'Getting Started';

  return {
    score: Math.min(100, score),
    level,
    breakdown: { completionRate, consistency, priorityFocus, streakBonus },
  };
}

export function getSmartInsights(userId: string): SmartInsight[] {
  const insights: SmartInsight[] = [];
  const categoryProgress = getCategoryProgress(userId, 30);
  const dailyProgress = getDailyProgress(userId, 14);
  const streak = getStreak(userId);
  const priorityProgress = getPriorityProgress(userId, 30);

  // Best category
  if (categoryProgress.length > 0) {
    const best = categoryProgress[0];
    insights.push({
      type: 'positive',
      icon: '🏆',
      message: `You perform best in ${best.category_name}`,
      detail: `${best.percentage}% completion rate over the last 30 days`,
    });
  }

  // Worst category
  if (categoryProgress.length > 1) {
    const worst = categoryProgress[categoryProgress.length - 1];
    if (worst.percentage < 50) {
      insights.push({
        type: 'suggestion',
        icon: '💡',
        message: `${worst.category_name} needs attention`,
        detail: `Only ${worst.percentage}% completion rate. Try focusing on this area.`,
      });
    }
  }

  // Weekend analysis
  const db = getDb();
  const weekendStats = db.prepare(`
    SELECT 
      CASE WHEN strftime('%w', date) IN ('0', '6') THEN 'weekend' ELSE 'weekday' END as day_type,
      ROUND(AVG(CASE WHEN status = 'completed' THEN 100.0 ELSE 0 END)) as avg_pct
    FROM task_logs
    WHERE user_id = ? AND date >= date('now', '-30 days')
    GROUP BY day_type
  `).all(userId) as Array<{ day_type: string; avg_pct: number }>;

  const weekday = weekendStats.find(w => w.day_type === 'weekday');
  const weekend = weekendStats.find(w => w.day_type === 'weekend');

  if (weekday && weekend && weekday.avg_pct - weekend.avg_pct > 15) {
    insights.push({
      type: 'negative',
      icon: '📉',
      message: 'Your completion rate drops on weekends',
      detail: `Weekday: ${Math.round(weekday.avg_pct)}% vs Weekend: ${Math.round(weekend.avg_pct)}%`,
    });
  }

  // Streak insight
  if (streak.currentStreak >= 7) {
    insights.push({
      type: 'positive',
      icon: '🔥',
      message: `Amazing ${streak.currentStreak}-day streak!`,
      detail: 'Keep it up! Consistency is the key to success.',
    });
  } else if (streak.currentStreak === 0) {
    insights.push({
      type: 'suggestion',
      icon: '🎯',
      message: 'Start a new streak today!',
      detail: 'Complete at least 50% of your tasks to begin a streak.',
    });
  }

  // High priority insight
  const highP = priorityProgress.find(p => p.priority === 'high');
  if (highP && highP.percentage < 60) {
    insights.push({
      type: 'negative',
      icon: '⚠️',
      message: 'High-priority tasks need more focus',
      detail: `Only ${highP.percentage}% of high-priority tasks completed.`,
    });
  } else if (highP && highP.percentage >= 80) {
    insights.push({
      type: 'positive',
      icon: '⭐',
      message: 'Great job on high-priority tasks!',
      detail: `${highP.percentage}% completion rate on your most important tasks.`,
    });
  }

  // Recent trend
  if (dailyProgress.length >= 7) {
    const firstHalf = dailyProgress.slice(0, 7);
    const secondHalf = dailyProgress.slice(7);
    const firstAvg = firstHalf.reduce((s, d) => s + d.percentage, 0) / firstHalf.length;
    const secondAvg = secondHalf.length > 0
      ? secondHalf.reduce((s, d) => s + d.percentage, 0) / secondHalf.length
      : firstAvg;

    if (secondAvg > firstAvg + 10) {
      insights.push({
        type: 'positive',
        icon: '📈',
        message: 'Your productivity is trending upward!',
        detail: `Your recent performance is ${Math.round(secondAvg - firstAvg)}% better than before.`,
      });
    }
  }

  return insights;
}

export function getWeeklyTrend(userId: string, weeks: number = 12): Array<{ week: string; percentage: number }> {
  const db = getDb();
  return db.prepare(`
    SELECT 
      strftime('%Y-W%W', date) as week,
      ROUND(SUM(CASE WHEN status = 'completed' THEN 1.0 ELSE 0 END) / COUNT(*) * 100) as percentage
    FROM task_logs
    WHERE user_id = ? AND date >= date('now', '-' || ? || ' days')
    GROUP BY week
    ORDER BY week ASC
  `).all(userId, weeks * 7) as Array<{ week: string; percentage: number }>;
}

export function getMonthlyTrend(userId: string): Array<{ month: string; percentage: number }> {
  const db = getDb();
  return db.prepare(`
    SELECT 
      strftime('%Y-%m', date) as month,
      ROUND(SUM(CASE WHEN status = 'completed' THEN 1.0 ELSE 0 END) / COUNT(*) * 100) as percentage
    FROM task_logs
    WHERE user_id = ?
    GROUP BY month
    ORDER BY month ASC
  `).all(userId) as Array<{ month: string; percentage: number }>;
}

export function getFullAnalytics(userId: string): AnalyticsSummary {
  return {
    dailyProgress: getDailyProgress(userId, 30),
    categoryProgress: getCategoryProgress(userId, 30),
    priorityProgress: getPriorityProgress(userId, 30),
    streak: getStreak(userId),
    productivityScore: getProductivityScore(userId),
    insights: getSmartInsights(userId),
    weeklyTrend: getWeeklyTrend(userId),
    monthlyTrend: getMonthlyTrend(userId),
  };
}
