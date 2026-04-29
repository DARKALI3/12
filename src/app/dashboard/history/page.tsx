'use client';

import { useEffect } from 'react';
import { useAnalyticsStore } from '@/lib/store';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function HistoryPage() {
  const { analytics, fetchAnalytics, isLoading } = useAnalyticsStore();

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Performance History</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
          Track your progress over time
        </p>
      </div>

      {/* Streak Banner */}
      <div className="card" style={{
        padding: 24, marginBottom: 24,
        background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))',
        border: '1px solid rgba(99,102,241,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <span className="streak-fire" style={{ fontSize: 40 }}>🔥</span>
          </div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>
              {analytics?.streak.currentStreak || 0}-Day Streak
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Longest streak: <strong>{analytics?.streak.longestStreak || 0} days</strong>
            </p>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Last active</p>
            <p style={{ fontSize: 14, fontWeight: 600 }}>
              {analytics?.streak.lastCompletionDate
                ? new Date(analytics.streak.lastCompletionDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
                : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Daily History Chart */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Daily Completion Rate</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={analytics?.dailyProgress || []}>
            <defs>
              <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              tickFormatter={(v) => {
                const d = new Date(v);
                return `${d.getMonth() + 1}/${d.getDate()}`;
              }}
              axisLine={false} tickLine={false}
            />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 13 }}
              formatter={(value: number) => [`${value}%`, 'Completed']}
              labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            />
            <Area type="monotone" dataKey="percentage" stroke="#6366f1" strokeWidth={2} fill="url(#histGrad)" dot={{ r: 3, fill: '#6366f1', stroke: 'var(--bg-card)', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Daily Breakdown Table */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Daily Breakdown</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Date', 'Total', 'Completed', 'Pending', 'Skipped', 'Rate'].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '10px 14px',
                    borderBottom: '1px solid var(--border)',
                    color: 'var(--text-muted)', fontWeight: 600, fontSize: 12,
                    whiteSpace: 'nowrap',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(analytics?.dailyProgress || []).slice().reverse().map(day => (
                <tr key={day.date} style={{ transition: 'background 0.15s' }}
                  onMouseOver={e => (e.currentTarget.style.background = 'var(--bg-secondary)')}
                  onMouseOut={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', fontWeight: 500 }}>
                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </td>
                  <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>{day.total}</td>
                  <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', color: 'var(--success)', fontWeight: 600 }}>{day.completed}</td>
                  <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', color: 'var(--warning)' }}>{day.pending}</td>
                  <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>{day.skipped}</td>
                  <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 60, height: 5 }}>
                        <div className="progress-fill" style={{
                          width: `${day.percentage}%`,
                          background: day.percentage >= 80 ? '#10b981' : day.percentage >= 50 ? '#6366f1' : '#f59e0b',
                        }} />
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 12 }}>{day.percentage}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
