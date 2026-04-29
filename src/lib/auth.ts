import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import { getDb } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'taskflow-super-secret-key-change-in-production-2024';
const JWT_EXPIRES_IN = '7d';

export interface JWTPayload {
  userId: string;
  username: string;
  role: 'admin' | 'user';
  displayName: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  display_name: string;
  role: 'admin' | 'user';
  avatar_url: string | null;
  created_at: string;
  last_login: string | null;
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function authenticateUser(username: string, password: string): Promise<{ user: User; token: string } | null> {
  const db = getDb();
  const row = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, username) as (User & { password_hash: string }) | undefined;

  if (!row) return null;

  const valid = await bcryptjs.compare(password, row.password_hash);
  if (!valid) return null;

  db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(row.id);

  const token = generateToken({
    userId: row.id,
    username: row.username,
    role: row.role,
    displayName: row.display_name,
  });

  const { password_hash, ...user } = row;
  return { user, token };
}

export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader?.startsWith('Bearer ')) return null;
  return authHeader.slice(7);
}

export function requireAuth(authHeader: string | null): JWTPayload {
  const token = extractTokenFromHeader(authHeader);
  if (!token) throw new Error('No token provided');
  const payload = verifyToken(token);
  if (!payload) throw new Error('Invalid token');
  return payload;
}

export function requireAdmin(authHeader: string | null): JWTPayload {
  const payload = requireAuth(authHeader);
  if (payload.role !== 'admin') throw new Error('Admin access required');
  return payload;
}
