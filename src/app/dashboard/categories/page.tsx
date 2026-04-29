'use client';

import { useEffect, useState } from 'react';
import { useTaskStore } from '@/lib/store';

export default function CategoriesPage() {
  const { categories, fetchCategories } = useTaskStore();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const iconMap: Record<string, string> = {
    heart: '❤️', briefcase: '💼', 'book-open': '📖', user: '🧑', users: '👥', 'dollar-sign': '💰', folder: '📁',
    star: '⭐', target: '🎯', coffee: '☕', music: '🎵', globe: '🌍',
  };

  const handleCreate = async (data: { name: string; color: string; icon: string }) => {
    const token = JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.token;
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (result.success) {
      fetchCategories();
      setShowModal(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Categories</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
            Organize tasks into categories
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Category
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {categories.map((cat, i) => (
          <div key={cat.id} className={`card card-glow animate-fade-in stagger-${Math.min(i + 1, 6)}`} style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `${cat.color}20`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22,
              }}>
                {iconMap[cat.icon] || '📁'}
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>{cat.name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: cat.color }} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{cat.color}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <CategoryModal onClose={() => setShowModal(false)} onCreate={handleCreate} />
      )}
    </div>
  );
}

function CategoryModal({ onClose, onCreate }: { onClose: () => void; onCreate: (data: { name: string; color: string; icon: string }) => void }) {
  const [form, setForm] = useState({ name: '', color: '#6366f1', icon: 'folder' });

  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6', '#3b82f6', '#ef4444', '#06b6d4', '#84cc16'];
  const icons = ['heart', 'briefcase', 'book-open', 'user', 'users', 'dollar-sign', 'star', 'target', 'coffee', 'music', 'globe', 'folder'];
  const iconMap: Record<string, string> = {
    heart: '❤️', briefcase: '💼', 'book-open': '📖', user: '🧑', users: '👥', 'dollar-sign': '💰',
    star: '⭐', target: '🎯', coffee: '☕', music: '🎵', globe: '🌍', folder: '📁',
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>New Category</h2>
          <button onClick={onClose} className="btn btn-ghost btn-icon">✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="label">Name *</label>
            <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Category name" />
          </div>
          <div>
            <label className="label">Color</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {colors.map(c => (
                <button
                  key={c}
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                  style={{
                    width: 32, height: 32, borderRadius: 8, background: c,
                    border: form.color === c ? '3px solid var(--text-primary)' : '2px solid transparent',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="label">Icon</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {icons.map(icon => (
                <button
                  key={icon}
                  onClick={() => setForm(f => ({ ...f, icon }))}
                  style={{
                    width: 40, height: 40, borderRadius: 8, fontSize: 20,
                    background: form.icon === icon ? 'var(--accent-bg)' : 'var(--bg-secondary)',
                    border: form.icon === icon ? '2px solid var(--accent)' : '1px solid var(--border)',
                    cursor: 'pointer', transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {iconMap[icon]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
          <button
            onClick={() => { if (form.name) onCreate(form); }}
            className="btn btn-primary" style={{ flex: 1 }}
          >
            Create Category
          </button>
        </div>
      </div>
    </div>
  );
}
