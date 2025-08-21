import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Obtener todos los pedidos
export async function GET() {
  try {
    // Obtener pedidos con relaciones de forma más segura
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Verificar que los datos son válidos
    const validOrders = orders.map(order => ({
      ...order,
      user: order.user || { id: 0, name: 'Usuario', email: 'N/A', avatar: null },
      items: order.items || [],
    }));

    return NextResponse.json(validOrders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    
    // Intentar obtener solo pedidos básicos si falla con relaciones
    try {
      const basicOrders = await prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
      });
      
      return NextResponse.json(basicOrders);
    } catch (fallbackError) {
      console.error('Error en fallback:', fallbackError);
      return NextResponse.json(
        { error: 'Error al obtener pedidos' },
        { status: 500 }
      );
    }
  }
}

// POST - Crear nuevo pedido
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, items, status = 'pending', paymentStatus = 'pending' } = body;

    // Validaciones
    if (!userId || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Usuario y items del pedido son requeridos' },
        { status: 400 }
      );
    }

    // Calcular total del pedido con precios reales de BD
    let total = 0;
    const itemsWithPrice: Array<{ productId: number; quantity: number; price: number }> = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        return NextResponse.json(
          { error: `Producto con ID ${item.productId} no encontrado` },
          { status: 400 }
        );
      }
      const price = product.price;
      itemsWithPrice.push({ productId: item.productId, quantity: item.quantity, price });
      total += price * item.quantity;
    }

    // Crear pedido con transacción
    const order = await prisma.$transaction(async (tx) => {
      // Crear el pedido
      const newOrder = await tx.order.create({
        data: {
          userId: parseInt(userId),
          status,
          paymentStatus,
          total,
        },
      });

      // Crear los items del pedido usando los precios de BD
      await tx.orderItem.createMany({
        data: itemsWithPrice.map((i) => ({
          orderId: newOrder.id,
          productId: i.productId,
          quantity: i.quantity,
          price: i.price,
        })),
      });

      return newOrder;
    });

    // Obtener el pedido completo con relaciones
    const completeOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(completeOrder, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Error al crear pedido' },
      { status: 500 }
    );
  }
}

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

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: {
        status,
        paymentStatus,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Error al actualizar pedido' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar pedido
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de pedido requerido' },
        { status: 400 }
      );
    }

    // Eliminar items del pedido primero
    await prisma.orderItem.deleteMany({
      where: { orderId: parseInt(id) },
    });

    // Eliminar el pedido
    await prisma.order.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: 'Pedido eliminado correctamente' });
  } catch (error) {
    console.error('Error deleting order:', error);
    return NextResponse.json(
      { error: 'Error al eliminar pedido' },
      { status: 500 }
    );
  }
} 