import bcrypt from 'bcryptjs';
import { cookies, headers } from 'next/headers';
import { prisma } from './prisma';
import { signAccessToken, signRefreshToken, verifyAccessToken, JwtPayload } from './jwt';
import crypto from 'crypto';

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(hash: string, password: string) {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export function validateIranPhone(phone: string) {
  // Iranian mobile: 09XXXXXXXXX or +989XXXXXXXXX or 989XXXXXXXXX
  const cleaned = phone.replace(/\s|-/g, '');
  return /^(09\d{9}|\+989\d{9}|989\d{9})$/.test(cleaned);
}

export function normalizePhone(phone: string) {
  const cleaned = phone.replace(/\s|-/g, '');
  if (cleaned.startsWith('+98')) return '0' + cleaned.slice(3);
  if (cleaned.startsWith('98')) return '0' + cleaned.slice(2);
  return cleaned;
}

export async function createSession(userId: string, userAgent?: string, ip?: string) {
  const refreshToken = await signRefreshToken(userId);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId,
      refreshToken,
      userAgent,
      ipAddress: ip,
      expiresAt,
    },
  });

  return refreshToken;
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const cookieStore = cookies();
  cookieStore.set('access_token', accessToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 15,
    path: '/',
  });
  cookieStore.set('refresh_token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });
}

export async function getCurrentUser(): Promise<JwtPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get('access_token')?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) throw new Error('UNAUTHORIZED');
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== 'ADMIN') throw new Error('FORBIDDEN');
  return user;
}

// Rate limiting simple in-memory + DB log
const attemptCache = new Map<string, { count: number; ts: number }>();

export async function checkRateLimit(identifier: string, maxAttempts = 5, windowMin = 15) {
  const key = identifier;
  const now = Date.now();
  const windowMs = windowMin * 60 * 1000;
  const entry = attemptCache.get(key);
  
  if (!entry || now - entry.ts > windowMs) {
    attemptCache.set(key, { count: 1, ts: now });
    return true;
  }
  if (entry.count >= maxAttempts) return false;
  entry.count += 1;
  return true;
}

// Local math captcha
export function generateCaptcha() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  const op = Math.random() > 0.5 ? '+' : '×';
  const answer = op === '+' ? a + b : a * b;
  const id = crypto.randomBytes(8).toString('hex');
  const question = `${a} ${op === '+' ? '+' : '×'} ${b} = ?`;
  // In production store in redis with TTL. For demo we encode answer.
  const token = Buffer.from(`${id}:${answer}:${Date.now()}`).toString('base64');
  return { question, token, id };
}

export function verifyCaptcha(token: string, userAnswer: string) {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [, answer, ts] = decoded.split(':');
    const age = Date.now() - parseInt(ts, 10);
    if (age > 5 * 60 * 1000) return false; // 5 min expiry
    return parseInt(userAnswer, 10) === parseInt(answer, 10);
  } catch {
    return false;
  }
}

export async function logLoginAttempt(phone: string, ip: string, success: boolean) {
  try {
    await prisma.loginAttempt.create({
      data: { phone, ipAddress: ip, success }
    });
  } catch {}
}
