'use client';

import { useEffect } from 'react';
import { useAnalyticsStore, useAuthStore } from '@/lib/store';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6'];

export default function AnalyticsPage() {
  const { analytics, fetchAnalytics, isLoading } = useAnalyticsStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const score = analytics?.productivityScore;
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - ((score?.score || 0) / 100) * circumference;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
          Deep insights into your productivity patterns
        </p>
      </div>

      {/* Top Row - Score + Priority + Category */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Productivity Score Ring */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, alignSelf: 'flex-start' }}>Productivity Score</h3>
          <div className="score-ring" style={{ width: 140, height: 140, marginBottom: 16 }}>
            <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="70" cy="70" r="54" fill="none" stroke="var(--border)" strokeWidth="10" />
              <circle
                cx="70" cy="70" r="54" fill="none"
                stroke={
                  (score?.score || 0) >= 70 ? '#10b981' :
                  (score?.score || 0) >= 40 ? '#6366f1' : '#f59e0b'
                }
                strokeWidth="10" strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div className="score-ring-label">
              <span style={{ fontSize: 28, fontWeight: 800 }}>{score?.score || 0}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{score?.level}</span>
            </div>
          </div>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Completion', value: score?.breakdown.completionRate || 0, max: 40, color: '#6366f1' },
              { label: 'Consistency', value: score?.breakdown.consistency || 0, max: 25, color: '#10b981' },
              { label: 'Priority Focus', value: score?.breakdown.priorityFocus || 0, max: 20, color: '#f59e0b' },
              { label: 'Streak Bonus', value: score?.breakdown.streakBonus || 0, max: 15, color: '#ec4899' },
            ].map(item => (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontWeight: 600 }}>{item.value}/{item.max}</span>
                </div>
                <div className="progress-bar" style={{ height: 4 }}>
                  <div className="progress-fill" style={{
                    width: `${(item.value / item.max) * 100}%`,
                    background: item.color,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>By Priority</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics?.priorityProgress || []} layout="vertical">
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="priority" type="category" tick={{ fontSize: 12, fill: 'var(--text-secondary)', textTransform: 'capitalize' } as object} axisLine={false} tickLine={false} width={60} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                formatter={(value: number) => [`${value}%`, 'Completion']}
              />
              <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={20}>
                {(analytics?.priorityProgress || []).map((entry) => (
                  <Cell
                    key={entry.priority}
                    fill={entry.priority === 'high' ? '#ef4444' : entry.priority === 'medium' ? '#f59e0b' : '#10b981'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {(analytics?.priorityProgress || []).map(p => (
              <div key={p.priority} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{p.priority}</span>
                <span style={{ fontWeight: 600 }}>{p.completed}/{p.total} tasks</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Donut */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>By Category</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={analytics?.categoryProgress || []}
                dataKey="percentage"
                nameKey="category_name"
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                strokeWidth={0}
              >
                {(analytics?.categoryProgress || []).map((entry, i) => (
                  <Cell key={entry.category_id} fill={entry.category_color || CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                formatter={(value: number) => [`${value}%`, 'Completion']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
            {(analytics?.categoryProgress || []).map((cat, i) => (
              <div key={cat.category_id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: cat.category_color || CHART_COLORS[i], flexShrink: 0 }} />
                <span style={{ flex: 1, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {cat.category_name}
                </span>
                <span style={{ fontWeight: 600 }}>{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Weekly Trend */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Weekly Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics?.weeklyTrend || []}>
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                axisLine={false} tickLine={false}
                tickFormatter={(v) => v.split('-')[1]}
              />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                formatter={(value: number) => [`${value}%`, 'Completion']}
              />
              <Bar dataKey="percentage" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Trend */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={analytics?.monthlyTrend || []}>
              <defs>
                <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false} tickLine={false}
                tickFormatter={(v) => {
                  const [y, m] = v.split('-');
                  return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(m) - 1];
                }}
              />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                formatter={(value: number) => [`${value}%`, 'Completion']}
              />
              <Area type="monotone" dataKey="percentage" stroke="#10b981" strokeWidth={2} fill="url(#colorMonthly)" dot={{ r: 4, fill: '#10b981', stroke: 'white', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>💡 Smart Insights</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          {(analytics?.insights || []).map((insight, i) => (
            <div key={i} className={`insight-card ${insight.type} animate-fade-in`} style={{ animationDelay: `${i * 0.05}s` }}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>{insight.icon}</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{insight.message}</p>
                {insight.detail && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{insight.detail}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
