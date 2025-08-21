import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { buildAuthCookie, signAuthToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Nombre, email y contraseña requeridos' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: 'El email ya está registrado' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase(),
        password: hashed,
        role: 'customer',
        status: 'active',
      },
    });

    const token = await signAuthToken({
      sub: String(user.id),
      name: user.name,
      email: user.email,
      role: user.role,
    });

    const res = NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
    res.headers.append('Set-Cookie', buildAuthCookie(token));
    return res;
  } catch (e) {
    console.error('Error en registro:', e);
    return NextResponse.json({ error: 'Error en registro' }, { status: 500 });
  }
} 