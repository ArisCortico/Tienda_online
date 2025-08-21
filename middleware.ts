import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from './lib/auth';

const PROTECTED_PREFIXES = ['/dashboard'];
const PROTECTED_API_MUTATIONS = ['/api/products', '/api/categories', '/api/users', '/api/orders', '/api/reviews'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPage = PROTECTED_PREFIXES.some(prefix => pathname.startsWith(prefix));
  const isProtectedApiMutation = PROTECTED_API_MUTATIONS.some(prefix => pathname.startsWith(prefix)) && ['POST','PUT','DELETE'].includes(request.method);

  if (!(isProtectedPage || isProtectedApiMutation)) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth_token')?.value;
  if (!token) {
    if (isProtectedPage) {
      const url = new URL('/login', request.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const payload = await verifyAuthToken(token);
  if (!payload) {
    if (isProtectedPage) {
      const url = new URL('/login', request.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
  }

  // Adjuntar datos básicos si se requiere en el futuro
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/products',
    '/api/categories',
    '/api/users',
    '/api/orders',
    '/api/reviews',

  ],
}; 