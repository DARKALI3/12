import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import bcryptjs from 'bcryptjs';

export async function GET(request: NextRequest) {
  try {
    requireAdmin(request.headers.get('authorization'));
    const db = getDb();

    const users = db.prepare(`
      SELECT id, username, email, display_name, role, avatar_url, created_at, last_login
      FROM users ORDER BY created_at ASC
    `).all();

    // Add progress info for each user
    const usersWithProgress = (users as Record<string, unknown>[]).map((user) => {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayStats = db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
        FROM task_logs WHERE user_id = ? AND date = ?
      `).get(user.id, todayStr) as { total: number; completed: number };

      return {
        ...user,
        today_total: todayStats.total,
        today_completed: todayStats.completed,
        today_percentage: todayStats.total > 0 ? Math.round((todayStats.completed / todayStats.total) * 100) : 0,
      };
    });

    return NextResponse.json({ success: true, data: usersWithProgress });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ success: false, error: message }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    requireAdmin(request.headers.get('authorization'));
    const db = getDb();
    const { username, email, password, display_name, role } = await request.json();

    if (!username || !email || !password || !display_name) {
      return NextResponse.json({ success: false, error: 'All fields are required' }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const hash = await bcryptjs.hash(password, 12);

    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, display_name, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, username, email, hash, display_name, role || 'user');

    const user = db.prepare('SELECT id, username, email, display_name, role, created_at FROM users WHERE id = ?').get(id);
    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ success: false, error: message }, { status: 401 });
  }
}