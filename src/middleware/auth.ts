import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: typeof users.$inferSelect;
}

const DEFAULT_ADMIN_EMAIL = 'veomradul@gmail.com';

export function isConfiguredAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envList = (process.env['ADMIN_EMAILS'] || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (envList.length > 0) {
    return envList.includes(normalized);
  }
  return normalized === DEFAULT_ADMIN_EMAIL.toLowerCase();
}

export async function syncUserFromToken(token: DecodedIdToken) {
  const email = (token.email ?? '').trim().toLowerCase();
  const isAdmin = isConfiguredAdminEmail(email);

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.uid, token.uid))
    .limit(1);

  if (existing.length > 0) {
    const current = existing[0];
    const shouldUpgradeAdmin = isAdmin && current.role !== 'admin';
    if (shouldUpgradeAdmin || (email && current.email !== email)) {
      const updated = await db
        .update(users)
        .set({
          email: email || current.email,
          role: shouldUpgradeAdmin ? 'admin' : current.role,
        })
        .where(eq(users.id, current.id))
        .returning();
      return updated[0];
    }
    return current;
  }

  const inserted = await db
    .insert(users)
    .values({
      uid: token.uid,
      email: email || `${token.uid}@shubhsankalpsewa.local`,
      fullName: token.name || '',
      role: isAdmin ? 'admin' : 'customer',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email: email || `${token.uid}@shubhsankalpsewa.local`,
      },
    })
    .returning();
  return inserted[0];
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await syncUserFromToken(decoded);
  } catch (error) {
    console.warn('Optional auth token verification failed:', error);
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Please sign in first.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Missing sign-in token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await syncUserFromToken(decoded);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (req.dbUser?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required.' });
      return;
    }
    next();
  });
};
