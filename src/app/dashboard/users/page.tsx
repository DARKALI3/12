'use client';

import { useEffect, useState } from 'react';
import { useAdminStore, useAnalyticsStore } from '@/lib/store';

export default function UsersPage() {
  const { users, fetchUsers, createUser } = useAdminStore();
  const { fetchAnalytics } = useAnalyticsStore();
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Users</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
            Manage users and view their progress
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add User
        </button>
      </div>

      {/* User Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {users.map((user, i) => (
          <div key={user.id} className={`card card-glow animate-fade-in stagger-${Math.min(i + 1, 6)}`} style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: user.role === 'admin'
                  ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                  : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: 16, fontWeight: 700,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              }}>
                {user.display_name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>{user.display_name}</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{user.username} • {user.role}</p>
              </div>
              <span className={`badge ${user.role === 'admin' ? 'badge-medium' : 'badge-low'}`}>
                {user.role === 'admin' ? '👑 Admin' : '👤 User'}
              </span>
            </div>

            {/* Today's progress */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Today&apos;s progress</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>{user.today_percentage}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{
                  width: `${user.today_percentage}%`,
                  background: user.today_percentage >= 80 ? 'linear-gradient(90deg, #10b981, #059669)' :
                    user.today_percentage >= 50 ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' :
                      'linear-gradient(90deg, #f59e0b, #d97706)',
                }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>
                {user.today_completed}/{user.today_total} tasks
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {user.email}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Create User Modal */}
      {showModal && (
        <CreateUserModal
          onClose={() => setShowModal(false)}
          onCreate={async (data) => {
            const success = await createUser(data);
            if (success) setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

function CreateUserModal({ onClose, onCreate }: { onClose: () => void; onCreate: (data: { username: string; email: string; password: string; display_name: string; role: string }) => void }) {
  const [form, setForm] = useState({
    username: '', email: '', password: '', display_name: '', role: 'user',
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Create New User</h2>
          <button onClick={onClose} className="btn btn-ghost btn-icon">✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="label">Display Name *</label>
            <input className="input" value={form.display_name} onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} placeholder="John Doe" />
          </div>
          <div>
            <label className="label">Username *</label>
            <input className="input" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="johndoe" />
          </div>
          <div>
            <label className="label">Email *</label>
            <input className="input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@example.com" />
          </div>
          <div>
            <label className="label">Password *</label>
            <input className="input" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Minimum 6 characters" />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
          <button
            onClick={() => { if (form.username && form.email && form.password && form.display_name) onCreate(form); }}
            className="btn btn-primary" style={{ flex: 1 }}
          >
            Create User
          </button>
        </div>
      </div>
    </div>
  );
}
