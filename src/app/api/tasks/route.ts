import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const payload = requireAuth(request.headers.get('authorization'));
    const db = getDb();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

    // Get all active tasks with category info and user's log status for the date
    const tasks = db.prepare(`
      SELECT 
        t.*,
        c.name as category_name,
        c.color as category_color,
        c.icon as category_icon,
        tl.status as log_status,
        tl.id as log_id,
        tl.completed_at,
        tl.time_spent_minutes,
        tl.notes as log_notes
      FROM tasks t
      JOIN categories c ON t.category_id = c.id
      LEFT JOIN task_logs tl ON t.id = tl.task_id AND tl.user_id = ? AND tl.date = ?
      WHERE t.is_active = 1
        AND (t.is_recurring = 1 OR t.specific_date = ?)
      ORDER BY t.sort_order ASC
    `).all(payload.userId, date, date);

    return NextResponse.json({ success: true, data: tasks });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ success: false, error: message }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    requireAdmin(request.headers.get('authorization'));
    const db = getDb();
    const body = await request.json();

    const { title, description, category_id, priority, estimated_minutes, is_recurring, specific_date, notes } = body;

    if (!title || !category_id) {
      return NextResponse.json({ success: false, error: 'Title and category are required' }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const maxOrder = db.prepare('SELECT MAX(sort_order) as max_order FROM tasks').get() as { max_order: number };

    db.prepare(`
      INSERT INTO tasks (id, title, description, category_id, priority, estimated_minutes, is_recurring, specific_date, notes, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, description || null, category_id, priority || 'medium', estimated_minutes || 30, is_recurring ? 1 : 0, specific_date || null, notes || null, (maxOrder.max_order || 0) + 1);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ success: false, error: message }, { status: error instanceof Error && error.message.includes('Admin') ? 403 : 401 });
  }
}
