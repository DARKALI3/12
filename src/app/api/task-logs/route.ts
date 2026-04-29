import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const payload = requireAuth(request.headers.get('authorization'));
    const db = getDb();
    const { task_id, date, status, time_spent_minutes, notes } = await request.json();

    if (!task_id || !date) {
      return NextResponse.json({ success: false, error: 'task_id and date are required' }, { status: 400 });
    }

    const existing = db.prepare('SELECT * FROM task_logs WHERE user_id = ? AND task_id = ? AND date = ?')
      .get(payload.userId, task_id, date);

    if (existing) {
      // Update existing log
      db.prepare(`
        UPDATE task_logs SET
          status = ?,
          completed_at = CASE WHEN ? = 'completed' THEN datetime('now') ELSE NULL END,
          time_spent_minutes = COALESCE(?, time_spent_minutes),
          notes = COALESCE(?, notes)
        WHERE user_id = ? AND task_id = ? AND date = ?
      `).run(status || 'completed', status || 'completed', time_spent_minutes, notes, payload.userId, task_id, date);
    } else {
      // Create new log
      db.prepare(`
        INSERT INTO task_logs (id, user_id, task_id, date, status, completed_at, time_spent_minutes, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        crypto.randomUUID(),
        payload.userId,
        task_id,
        date,
        status || 'completed',
        (status || 'completed') === 'completed' ? new Date().toISOString() : null,
        time_spent_minutes || null,
        notes || null
      );
    }

    return NextResponse.json({ success: true, message: 'Task status updated' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ success: false, error: message }, { status: 401 });
  }
}
