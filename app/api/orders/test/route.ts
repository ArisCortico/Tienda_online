import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Test endpoint para verificar pedidos
export async function GET() {
  try {
    // Verificar si la tabla existe
    const orderCount = await prisma.order.count();
    
    // Obtener un pedido simple
    const orders = await prisma.order.findMany({
      take: 1,
    });

    return NextResponse.json({
      message: 'Test endpoint funcionando',
      orderCount,
      sampleOrder: orders[0] || null,
    });
  } catch (error) {
    console.error('Error en test endpoint:', error);
    return NextResponse.json(
      { error: 'Error en test endpoint', details: error.message },
      { status: 500 }
    );
  }
} 