import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PUT - Aprobar o rechazar reseña
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID de reseña y estado son requeridos' },
        { status: 400 }
      );
    }

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Estado debe ser "approved" o "rejected"' },
        { status: 400 }
      );
    }

    const review = await prisma.review.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        user: true,
        product: true,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error('Error updating review status:', error);
    return NextResponse.json(
      { error: 'Error al actualizar estado de la reseña' },
      { status: 500 }
    );
  }
} 