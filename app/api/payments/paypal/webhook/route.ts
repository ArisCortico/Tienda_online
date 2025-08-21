import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event_type, resource } = body;

    console.log('PayPal Webhook recibido:', event_type);

    // Procesar diferentes tipos de eventos
    switch (event_type) {
      case 'PAYMENT.CAPTURE.COMPLETED':
        await handlePaymentCompleted(resource);
        break;
      
      case 'PAYMENT.CAPTURE.DENIED':
        await handlePaymentDenied(resource);
        break;
      
      case 'PAYMENT.CAPTURE.REFUNDED':
        await handlePaymentRefunded(resource);
        break;
      
      default:
        console.log('Evento no manejado:', event_type);
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error en webhook de PayPal:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

async function handlePaymentCompleted(resource: any) {
  try {
    const { custom_id, amount } = resource;
    const orderId = parseInt(custom_id);

    if (!orderId) {
      console.error('OrderId no encontrado en el webhook');
      return;
    }

    // Actualizar estado del pedido
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'processing',
        paymentStatus: 'paid',
      },
    });

    console.log(`Pedido ${orderId} marcado como pagado`);

  } catch (error) {
    console.error('Error al procesar pago completado:', error);
  }
}

async function handlePaymentDenied(resource: any) {
  try {
    const { custom_id } = resource;
    const orderId = parseInt(custom_id);

    if (!orderId) return;

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'cancelled',
        paymentStatus: 'failed',
      },
    });

    console.log(`Pedido ${orderId} marcado como fallido`);

  } catch (error) {
    console.error('Error al procesar pago denegado:', error);
  }
}

async function handlePaymentRefunded(resource: any) {
  try {
    const { custom_id } = resource;
    const orderId = parseInt(custom_id);

    if (!orderId) return;

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'cancelled',
        paymentStatus: 'refunded',
      },
    });

    console.log(`Pedido ${orderId} marcado como reembolsado`);

  } catch (error) {
    console.error('Error al procesar reembolso:', error);
  }
}
