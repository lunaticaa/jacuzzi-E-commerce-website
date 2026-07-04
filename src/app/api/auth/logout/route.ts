import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST() {
  const cookieStore = cookies();
  const refresh = cookieStore.get('refresh_token')?.value;
  if (refresh) {
    await prisma.session.deleteMany({ where: { refreshToken: refresh } }).catch(()=>{});
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set('access_token', '', { maxAge: 0, path: '/' });
  res.cookies.set('refresh_token', '', { maxAge: 0, path: '/' });
  return res;
}
