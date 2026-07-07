import { NextRequest, NextResponse } from 'next/server';
import { signupSchema } from '@/lib/validators';
import { prisma } from '@/lib/prisma';
import { hashPassword, normalizePhone, validateIranPhone, verifyCaptcha, checkRateLimit, createSession, setAuthCookies, logLoginAttempt } from '@/lib/auth';
import { signAccessToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const { fullName, phone, password, captchaToken, captchaAnswer } = parsed.data;

    if (!verifyCaptcha(captchaToken, captchaAnswer)) {
      return NextResponse.json({ error: 'کپچا اشتباه است' }, { status: 400 });
    }

    const normalizedPhone = normalizePhone(phone);
    if (!validateIranPhone(normalizedPhone)) {
      return NextResponse.json({ error: 'شماره موبایل معتبر نیست' }, { status: 400 });
    }

    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const rateKey = `signup:${ip}:${normalizedPhone}`;
    if (!(await checkRateLimit(rateKey, 5, 15))) {
      return NextResponse.json({ error: 'تعداد تلاش بیش از حد. ۱۵ دقیقه بعد تلاش کنید.' }, { status: 429 });
    }

    const existing = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
    if (existing) {
      return NextResponse.json({ error: 'این شماره قبلاً ثبت‌نام کرده' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { fullName, phone: normalizedPhone, passwordHash }
    });

    await logLoginAttempt(normalizedPhone, ip, true);

    const accessToken = await signAccessToken({
      sub: user.id,
      phone: user.phone,
      role: user.role as 'CUSTOMER' | 'ADMIN',
      name: user.fullName,
    });
    const refreshToken = await createSession(user.id, req.headers.get('user-agent')||undefined, ip);

    const res = NextResponse.json({ ok: true, user: { id: user.id, fullName: user.fullName, phone: user.phone, role: user.role }});
    res.cookies.set('access_token', accessToken, { httpOnly: false, secure: process.env.NODE_ENV==='production', sameSite: 'lax', path: '/', maxAge: 60*15 });
    res.cookies.set('refresh_token', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV==='production', sameSite: 'strict', path: '/', maxAge: 60*60*24*30 });
    return res;
  } catch (e:any) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}

// GET captcha
export async function GET() {
  const { generateCaptcha } = await import('@/lib/auth');
  const cap = generateCaptcha();
  return NextResponse.json(cap);
}
