'use client';

import { useState } from 'react';
import { useAdminStore } from '@/lib/store';

export default function ReportsPage() {
  const { exportReport } = useAdminStore();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format: string) => {
    setIsExporting(true);
    const filters: Record<string, string> = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    await exportReport(format, filters);
    setIsExporting(false);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Reports</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
          Export task completion data for analysis
        </p>
      </div>

      <div className="card" style={{ padding: 28, maxWidth: 600 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Export Data</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          <div>
            <label className="label">Start Date</label>
            <input
              type="date"
              className="input"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label">End Date</label>
            <input
              type="date"
              className="input"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => handleExport('csv')}
            disabled={isExporting}
            className="btn btn-primary btn-lg"
            style={{ flex: 1 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export CSV
          </button>
          <button
            onClick={() => handleExport('json')}
            disabled={isExporting}
            className="btn btn-secondary btn-lg"
            style={{ flex: 1 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export JSON
          </button>
        </div>

        <div style={{
          marginTop: 20, padding: 14, background: 'var(--accent-bg)',
          borderRadius: 10, border: '1px solid rgba(99,102,241,0.15)',
        }}>
          <p style={{ fontSize: 12, color: 'var(--accent)' }}>
            💡 Reports include all users&apos; task completion data. Use filters to narrow down the date range.
          </p>
        </div>
      </div>
    </div>
  );
}
