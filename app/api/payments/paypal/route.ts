import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST - Crear pedido para PayPal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, userId, currency = 'EUR' } = body;

    // Validaciones
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Items del pedido son requeridos' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'ID de usuario es requerido' },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Calcular total y validar productos
    let total = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        return NextResponse.json(
          { error: `Producto con ID ${item.productId} no encontrado` },
          { status: 400 }
        );
      }

      if (product.status !== 'active') {
        return NextResponse.json(
          { error: `Producto ${product.name} no está disponible` },
          { status: 400 }
        );
      }

      const itemTotal = product.price * item.quantity;
      total += itemTotal;

      validatedItems.push({
        productId: item.productId,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Crear pedido en estado 'pending'
    const order = await prisma.order.create({
      data: {
        userId: parseInt(userId),
        total,
        status: 'pending',
        paymentStatus: 'pending',
      },
    });

    // Crear items del pedido
    await prisma.orderItem.createMany({
      data: validatedItems.map(item => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      })),
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      total: total.toFixed(2),
      currency,
      items: validatedItems,
    });

  } catch (error) {
    console.error('Error creating PayPal order:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// PUT - Confirmar pago de PayPal
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, paypalOrderId, status } = body;

    if (!orderId || !paypalOrderId) {
      return NextResponse.json(
        { error: 'OrderId y PayPalOrderId son requeridos' },
        { status: 400 }
      );
    }

    // Actualizar estado del pedido
    const order = await prisma.order.update({
      where: { id: parseInt(orderId) },
      data: {
        status: status === 'COMPLETED' ? 'processing' : 'cancelled',
        paymentStatus: status === 'COMPLETED' ? 'paid' : 'failed',
      },
    });

    // Si el pago fue exitoso, actualizar último login del usuario
    if (status === 'COMPLETED' && order.userId) {
      await prisma.user.update({
        where: { id: order.userId },
        data: {
          lastLogin: new Date(),
        },
      });
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      status: order.status,
      paymentStatus: order.paymentStatus,
    });

  } catch (error) {
    console.error('Error confirming PayPal payment:', error);
    return NextResponse.json(
      { error: 'Error al confirmar el pago' },
      { status: 500 }
    );
  }
}
