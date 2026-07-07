import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validators';
import { prisma } from '@/lib/prisma';
import { verifyPassword, normalizePhone, verifyCaptcha, checkRateLimit, createSession, logLoginAttempt } from '@/lib/auth';
import { signAccessToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const { phone, password, captchaToken, captchaAnswer } = parsed.data;
    if (!verifyCaptcha(captchaToken, captchaAnswer)) {
      return NextResponse.json({ error: 'کپچا اشتباه است' }, { status: 400 });
    }
    const normalizedPhone = normalizePhone(phone);
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const rateKey = `login:${ip}:${normalizedPhone}`;
    if (!(await checkRateLimit(rateKey, 5, 15))) {
      await logLoginAttempt(normalizedPhone, ip, false);
      return NextResponse.json({ error: 'تعداد تلاش بیش از حد مجاز' }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { phone: normalizedPhone }});
    if (!user || user.isBlocked) {
      await logLoginAttempt(normalizedPhone, ip, false);
      return NextResponse.json({ error: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 });
    }
    const ok = await verifyPassword(user.passwordHash, password);
    if (!ok) {
      await logLoginAttempt(normalizedPhone, ip, false);
      return NextResponse.json({ error: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 });
    }
    await logLoginAttempt(normalizedPhone, ip, true);
    const accessToken = await signAccessToken({
      sub: user.id,
      phone: user.phone,
      role: user.role as 'CUSTOMER' | 'ADMIN',
      name: user.fullName,
    });
    const refreshToken = await createSession(user.id, req.headers.get('user-agent')||undefined, ip);
    const res = NextResponse.json({ ok: true, user: { id:user.id, fullName:user.fullName, phone:user.phone, role:user.role }});
    res.cookies.set('access_token', accessToken, { httpOnly:false, secure: process.env.NODE_ENV==='production', sameSite:'lax', path:'/', maxAge: 60*15 });
    res.cookies.set('refresh_token', refreshToken, { httpOnly:true, secure: process.env.NODE_ENV==='production', sameSite:'strict', path:'/', maxAge: 60*60*24*30 });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}

export async function GET() {
  const { generateCaptcha } = await import('@/lib/auth');
  return NextResponse.json(generateCaptcha());
}
