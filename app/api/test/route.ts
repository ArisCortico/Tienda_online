import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  try {
    // Prueba simple de conexión
    const userCount = await prisma.user.count();
    
    return NextResponse.json({ 
      message: 'Conexión exitosa',
      userCount: userCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error en test endpoint:', error);
    return NextResponse.json({ 
      error: 'Error de conexión',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 });
  }
} 