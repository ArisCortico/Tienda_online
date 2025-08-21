import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PUT - Actualizar estado del pedido
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, paymentStatus } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de pedido requerido' },
        { status: 400 }
      );
    }

    if (status && !['pending', 'processing', 'completed', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { error: 'Estado de pedido inválido' },
        { status: 400 }
      );
    }

    if (paymentStatus && !['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
      return NextResponse.json(
        { error: 'Estado de pago inválido' },
        { status: 400 }
      );
    }

    // Verificar si el pedido existe
    const existingOrder = await prisma.order.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Pedido no encontrado' },
        { status: 404 }
      );
    }

    // Actualizar solo los campos proporcionados
    const updateData: any = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error updating order status:', error);
    
    // Manejar errores específicos
    if (error instanceof Error) {
      if (error.message.includes('Record to update not found')) {
        return NextResponse.json(
          { error: 'Pedido no encontrado' },
          { status: 404 }
        );
      }
      
      if (error.message.includes('Connection') || error.message.includes('connect')) {
        return NextResponse.json(
          { error: 'Error de conexión con la base de datos' },
          { status: 500 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Error al actualizar estado del pedido' },
      { status: 500 }
    );
  }
} 