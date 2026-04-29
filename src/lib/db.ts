import Database from 'better-sqlite3';
import path from 'path';
import bcryptjs from 'bcryptjs';

const DB_PATH = path.join(process.cwd(), 'taskflow.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'user')),
      avatar_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login TEXT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      color TEXT NOT NULL DEFAULT '#6366f1',
      icon TEXT NOT NULL DEFAULT 'folder',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      category_id TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('high', 'medium', 'low')),
      estimated_minutes INTEGER DEFAULT 30,
      is_recurring INTEGER NOT NULL DEFAULT 1,
      specific_date TEXT,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS task_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'skipped')),
      completed_at TEXT,
      time_spent_minutes INTEGER,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      UNIQUE(user_id, task_id, date)
    );

    CREATE INDEX IF NOT EXISTS idx_task_logs_user_date ON task_logs(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_task_logs_date ON task_logs(date);
    CREATE INDEX IF NOT EXISTS idx_task_logs_status ON task_logs(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_active ON tasks(is_active);
  `);

  // Seed default admin and categories if empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const adminId = crypto.randomUUID();
    const userId = crypto.randomUUID();
    const adminHash = bcryptjs.hashSync('admin123', 12);
    const userHash = bcryptjs.hashSync('user123', 12);

    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, display_name, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(adminId, 'admin', 'admin@taskflow.io', adminHash, 'System Admin', 'admin');

    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, display_name, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, 'user', 'user@taskflow.io', userHash, 'John Doe', 'user');

    // Seed categories
    const categories = [
      { name: 'Health & Fitness', color: '#10b981', icon: 'heart' },
      { name: 'Work & Productivity', color: '#3b82f6', icon: 'briefcase' },
      { name: 'Learning & Growth', color: '#8b5cf6', icon: 'book-open' },
      { name: 'Personal Care', color: '#f59e0b', icon: 'user' },
      { name: 'Social & Family', color: '#ec4899', icon: 'users' },
      { name: 'Finance', color: '#14b8a6', icon: 'dollar-sign' },
    ];

    const insertCat = db.prepare(`
      INSERT INTO categories (id, name, color, icon, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    const catIds: string[] = [];
    categories.forEach((cat, i) => {
      const catId = crypto.randomUUID();
      catIds.push(catId);
      insertCat.run(catId, cat.name, cat.color, cat.icon, i);
    });

    // Seed tasks
    const tasks = [
      { title: 'Morning Exercise', desc: '30 minutes of cardio or strength training', catIdx: 0, priority: 'high', est: 30 },
      { title: 'Drink 8 Glasses of Water', desc: 'Stay hydrated throughout the day', catIdx: 0, priority: 'high', est: 5 },
      { title: 'Take Vitamins', desc: 'Daily vitamin supplements', catIdx: 0, priority: 'medium', est: 2 },
      { title: 'Review Daily Goals', desc: 'Plan your top 3 priorities for the day', catIdx: 1, priority: 'high', est: 15 },
      { title: 'Deep Work Session', desc: 'Focus on your most important task without distractions', catIdx: 1, priority: 'high', est: 120 },
      { title: 'Clear Email Inbox', desc: 'Process and respond to emails', catIdx: 1, priority: 'medium', est: 30 },
      { title: 'Read for 30 Minutes', desc: 'Read a book or educational content', catIdx: 2, priority: 'medium', est: 30 },
      { title: 'Practice a New Skill', desc: 'Spend time learning something new', catIdx: 2, priority: 'medium', est: 45 },
      { title: 'Journal / Reflection', desc: 'Write about your day and lessons learned', catIdx: 2, priority: 'low', est: 15 },
      { title: 'Skincare Routine', desc: 'Morning and evening skincare', catIdx: 3, priority: 'medium', est: 10 },
      { title: 'Meditation', desc: '10 minutes of mindfulness meditation', catIdx: 3, priority: 'high', est: 10 },
      { title: 'Healthy Meal Prep', desc: 'Prepare nutritious meals', catIdx: 3, priority: 'medium', est: 45 },
      { title: 'Call a Friend or Family', desc: 'Stay connected with loved ones', catIdx: 4, priority: 'low', est: 15 },
      { title: 'Quality Family Time', desc: 'Dedicated time with family', catIdx: 4, priority: 'medium', est: 60 },
      { title: 'Track Expenses', desc: 'Log daily spending', catIdx: 5, priority: 'medium', est: 10 },
      { title: 'Review Financial Goals', desc: 'Check progress on savings and investments', catIdx: 5, priority: 'low', est: 15 },
    ];

    const insertTask = db.prepare(`
      INSERT INTO tasks (id, title, description, category_id, priority, estimated_minutes, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    tasks.forEach((task, i) => {
      insertTask.run(crypto.randomUUID(), task.title, task.desc, catIds[task.catIdx], task.priority, task.est, i);
    });

    // Create task logs for demo user for the past 30 days
    const insertLog = db.prepare(`
      INSERT OR IGNORE INTO task_logs (id, user_id, task_id, date, status, completed_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const allTasks = db.prepare('SELECT id FROM tasks').all() as { id: string }[];

    for (let d = 30; d >= 0; d--) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      const dateStr = date.toISOString().split('T')[0];

      allTasks.forEach((task) => {
        const rand = Math.random();
        const status = rand > 0.3 ? 'completed' : rand > 0.15 ? 'pending' : 'skipped';
        insertLog.run(
          crypto.randomUUID(),
          userId,
          task.id,
          dateStr,
          status,
          status === 'completed' ? date.toISOString() : null
        );
      });
    }
  }
}
