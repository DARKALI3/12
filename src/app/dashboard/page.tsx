'use client';

import { useEffect, useMemo } from 'react';
import { useAuthStore, useTaskStore, useAnalyticsStore } from '@/lib/store';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6'];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { tasks, fetchTasks, selectedDate } = useTaskStore();
  const { analytics, fetchAnalytics, isLoading } = useAnalyticsStore();

  useEffect(() => {
    fetchTasks();
    fetchAnalytics();
  }, [fetchTasks, fetchAnalytics]);

  const todayStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.log_status === 'completed').length;
    const pending = tasks.filter(t => !t.log_status || t.log_status === 'pending').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, percentage };
  }, [tasks]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>
          {greeting}, {user?.display_name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Here&apos;s your productivity overview for today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        {/* Today's Progress */}
        <div className="card card-glow" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', top: -20, right: -20, width: 80, height: 80,
            borderRadius: '50%', background: 'rgba(99,102,241,0.08)',
          }} />
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Today&apos;s Progress</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>{todayStats.percentage}%</span>
          </div>
          <div className="progress-bar" style={{ marginTop: 12 }}>
            <div
              className="progress-fill"
              style={{
                width: `${todayStats.percentage}%`,
                background: `linear-gradient(90deg, #6366f1, #8b5cf6)`,
              }}
            />
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            {todayStats.completed} of {todayStats.total} tasks completed
          </p>
        </div>

        {/* Streak */}
        <div className="card card-glow" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', top: -20, right: -20, width: 80, height: 80,
            borderRadius: '50%', background: 'rgba(245,158,11,0.08)',
          }} />
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Current Streak</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="streak-fire">🔥</span>
            <span style={{ fontSize: 32, fontWeight: 800, color: 'var(--warning)' }}>
              {analytics?.streak.currentStreak || 0}
            </span>
            <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>days</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            Best: {analytics?.streak.longestStreak || 0} days
          </p>
        </div>

        {/* Productivity Score */}
        <div className="card card-glow" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', top: -20, right: -20, width: 80, height: 80,
            borderRadius: '50%', background: 'rgba(16,185,129,0.08)',
          }} />
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Productivity Score</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: 'var(--success)' }}>
              {analytics?.productivityScore.score || 0}
            </span>
            <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/100</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            {analytics?.productivityScore.level || 'Loading...'}
          </p>
        </div>

        {/* Pending Tasks */}
        <div className="card card-glow" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', top: -20, right: -20, width: 80, height: 80,
            borderRadius: '50%', background: 'rgba(239,68,68,0.08)',
          }} />
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Pending Tasks</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: todayStats.pending > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {todayStats.pending}
            </span>
            <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>remaining</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            {todayStats.pending === 0 ? 'All done! 🎉' : 'Keep going!'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Progress Trend */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>30-Day Progress Trend</h3>
          {isLoading ? (
            <div className="skeleton" style={{ height: 250 }} />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={analytics?.dailyProgress || []}>
                <defs>
                  <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  tickFormatter={(v) => new Date(v).getDate().toString()}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 10, fontSize: 13,
                  }}
                  formatter={(value: number) => [`${value}%`, 'Completion']}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#colorProgress)"
                  dot={false}
                  activeDot={{ r: 5, fill: '#6366f1', stroke: 'white', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>By Category</h3>
          {isLoading ? (
            <div className="skeleton" style={{ height: 250 }} />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={analytics?.categoryProgress || []}
                    dataKey="completed"
                    nameKey="category_name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {(analytics?.categoryProgress || []).map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: 10, fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {(analytics?.categoryProgress || []).slice(0, 4).map((cat, i) => (
                  <div key={cat.category_id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: CHART_COLORS[i], flexShrink: 0 }} />
                    <span style={{ flex: 1, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cat.category_name}
                    </span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cat.percentage}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Smart Insights */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
          💡 Smart Insights
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          {(analytics?.insights || []).map((insight, i) => (
            <div key={i} className={`insight-card ${insight.type} animate-fade-in stagger-${i + 1}`}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>{insight.icon}</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{insight.message}</p>
                {insight.detail && (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{insight.detail}</p>
                )}
              </div>
            </div>
          ))}
          {(!analytics?.insights || analytics.insights.length === 0) && !isLoading && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Complete more tasks to unlock smart insights! 🚀
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
