import { SignJWT, jwtVerify } from 'jose';

const DEFAULT_ALG = 'HS256';

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'dev-insecure-secret-change-me';
  return new TextEncoder().encode(secret);
}

export type JwtPayload = {
  sub: string;
  name: string;
  email: string;
  role: string;
};

export async function signAuthToken(payload: JwtPayload, expiresIn = '7d'): Promise<string> {
  const secret = getJwtSecret();
  const token = await new SignJWT(payload as any)
    .setProtectedHeader({ alg: DEFAULT_ALG })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
  return token;
}

export async function verifyAuthToken(token: string): Promise<JwtPayload | null> {
  try {
    const secret = getJwtSecret();
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [DEFAULT_ALG],
    });
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export function buildAuthCookie(token: string): string {
  const isProd = process.env.NODE_ENV === 'production';
  // 7 días
  const maxAge = 7 * 24 * 60 * 60;
  return `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}; ${isProd ? 'Secure;' : ''}`;
}

export function clearAuthCookie(): string {
  const isProd = process.env.NODE_ENV === 'production';
  return `auth_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; ${isProd ? 'Secure;' : ''}`;
} 