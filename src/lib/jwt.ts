import * as jose from 'jose';

const ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET || 'change-me-access-secret-iran-jacuzzi-32chars!'
);
const REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || 'change-me-refresh-secret-iran-jacuzzi-32chars!!'
);

export type JwtPayload = {
  sub: string;
  phone: string;
  role: 'CUSTOMER' | 'ADMIN';
  name: string;
};

export async function signAccessToken(payload: JwtPayload) {
  return await new jose.SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .setSubject(payload.sub)
    .sign(ACCESS_SECRET);
}

export async function signRefreshToken(userId: string) {
  return await new jose.SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .setSubject(userId)
    .sign(REFRESH_SECRET);
}

export async function verifyAccessToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jose.jwtVerify(token, ACCESS_SECRET);
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string) {
  try {
    const { payload } = await jose.jwtVerify(token, REFRESH_SECRET);
    return payload;
  } catch {
    return null;
  }
}
