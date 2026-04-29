'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuthStore, useTaskStore } from '@/lib/store';

export default function TasksPage() {
  const { user } = useAuthStore();
  const { tasks, categories, fetchTasks, fetchCategories, toggleTask, selectedDate, setSelectedDate, createTask, updateTask, deleteTask } = useTaskStore();
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Record<string, unknown> | null>(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetchTasks();
    fetchCategories();
  }, [fetchTasks, fetchCategories]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (filter === 'completed') return t.log_status === 'completed';
      if (filter === 'pending') return !t.log_status || t.log_status === 'pending';
      if (filter === 'high' || filter === 'medium' || filter === 'low') return t.priority === filter;
      return true;
    });
  }, [tasks, filter]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.log_status === 'completed').length;
    return { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [tasks]);

  const handleToggle = (taskId: string, currentStatus: string | undefined) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    toggleTask(taskId, newStatus);
  };

  const priorityConfig: Record<string, { color: string; bg: string; label: string }> = {
    high: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: 'High' },
    medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Medium' },
    low: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Low' },
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
            {isAdmin ? 'Task Manager' : 'My Tasks'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
            {stats.completed}/{stats.total} completed • {stats.percentage}% done
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Date picker */}
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input"
            style={{ width: 160 }}
          />
          {isAdmin && (
            <button onClick={() => { setEditTask(null); setShowModal(true); }} className="btn btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Daily Progress</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{stats.percentage}%</span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-fill" style={{
            width: `${stats.percentage}%`,
            background: stats.percentage >= 80 ? 'linear-gradient(90deg, #10b981, #059669)' :
              stats.percentage >= 50 ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' :
                'linear-gradient(90deg, #f59e0b, #d97706)',
          }} />
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'completed', label: 'Completed' },
          { key: 'high', label: '🔴 High' },
          { key: 'medium', label: '🟡 Medium' },
          { key: 'low', label: '🟢 Low' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filteredTasks.map((task, i) => {
          const isCompleted = task.log_status === 'completed';
          const pc = priorityConfig[task.priority];
          return (
            <div
              key={task.id}
              className={`task-item ${isCompleted ? 'completed' : ''} animate-fade-in stagger-${Math.min(i + 1, 6)}`}
              style={{ opacity: 1 }}
            >
              {/* Checkbox */}
              <div
                className={`task-checkbox ${isCompleted ? 'checked' : ''}`}
                onClick={() => handleToggle(task.id, task.log_status)}
              >
                {isCompleted && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>

              {/* Task info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="task-title" style={{ fontSize: 14, fontWeight: 600 }}>
                    {task.title}
                  </span>
                  <span className="badge" style={{ background: pc.bg, color: pc.color }}>
                    {pc.label}
                  </span>
                </div>
                {task.description && (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.description}
                  </p>
                )}
                <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    fontSize: 11, color: task.category_color, fontWeight: 500,
                  }}>
                    <span style={{ width: 6, height: 6, borderRadius: 2, background: task.category_color }} />
                    {task.category_name}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    ⏱ {task.estimated_minutes}min
                  </span>
                </div>
              </div>

              {/* Admin actions */}
              {isAdmin && (
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={(e) => { e.stopPropagation(); setEditTask(task as unknown as Record<string, unknown>); setShowModal(true); }}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={(e) => { e.stopPropagation(); if (confirm('Delete this task?')) { deleteTask(task.id); fetchTasks(); } }}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 40, marginBottom: 12 }}>📋</p>
            <p style={{ fontSize: 15, fontWeight: 600 }}>No tasks found</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              {filter !== 'all' ? 'Try changing the filter' : 'Tasks will appear here once assigned'}
            </p>
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showModal && isAdmin && (
        <TaskModal
          task={editTask}
          categories={categories}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSave={async (data) => {
            if (editTask) {
              await updateTask(editTask.id as string, data);
            } else {
              await createTask(data);
            }
            fetchTasks();
            setShowModal(false);
            setEditTask(null);
          }}
        />
      )}
    </div>
  );
}

function TaskModal({
  task,
  categories,
  onClose,
  onSave,
}: {
  task: Record<string, unknown> | null;
  categories: { id: string; name: string }[];
  onClose: () => void;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [form, setForm] = useState({
    title: (task?.title as string) || '',
    description: (task?.description as string) || '',
    category_id: (task?.category_id as string) || categories[0]?.id || '',
    priority: (task?.priority as string) || 'medium',
    estimated_minutes: (task?.estimated_minutes as number) || 30,
    is_recurring: task?.is_recurring !== undefined ? Boolean(task.is_recurring) : true,
    notes: (task?.notes as string) || '',
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>
            {task ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button onClick={onClose} className="btn btn-ghost btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="label">Task Title *</label>
            <input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Enter task title" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional description" style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Category *</label>
              <select className="select" value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Estimated Time (min)</label>
              <input className="input" type="number" min="1" value={form.estimated_minutes} onChange={e => setForm(f => ({ ...f, estimated_minutes: parseInt(e.target.value) || 30 }))} />
            </div>
            <div>
              <label className="label">Repeats Daily</label>
              <select className="select" value={form.is_recurring ? 'yes' : 'no'} onChange={e => setForm(f => ({ ...f, is_recurring: e.target.value === 'yes' }))}>
                <option value="yes">Yes, daily</option>
                <option value="no">No, one-time</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional notes" style={{ resize: 'vertical' }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
          <button
            onClick={() => { if (form.title && form.category_id) onSave(form); }}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            {task ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
