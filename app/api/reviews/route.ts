import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Obtener todas las reseñas
export async function GET() {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        user: true,
        product: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Error al obtener reseñas' },
      { status: 500 }
    );
  }
}

// POST - Crear nueva reseña
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId, rating, comment, status = 'pending' } = body;

    // Validaciones
    if (!userId || !productId || !rating || !comment) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    // Validar que el rating esté entre 1 y 5
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'El rating debe estar entre 1 y 5' },
        { status: 400 }
      );
    }

    // Verificar si el usuario ya ha reseñado este producto
    const existingReview = await prisma.review.findFirst({
      where: {
        userId: parseInt(userId),
        productId: parseInt(productId),
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: 'Ya has reseñado este producto' },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: parseInt(userId),
        productId: parseInt(productId),
        rating: parseInt(rating),
        comment,
        status,
      },
      include: {
        user: true,
        product: true,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Error al crear reseña' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar reseña
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, rating, comment, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de reseña requerido' },
        { status: 400 }
      );
    }

    // Validar que el rating esté entre 1 y 5
    if (rating && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        { error: 'El rating debe estar entre 1 y 5' },
        { status: 400 }
      );
    }

    const review = await prisma.review.update({
      where: { id: parseInt(id) },
      data: {
        rating: rating ? parseInt(rating) : undefined,
        comment,
        status,
      },
      include: {
        user: true,
        product: true,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error('Error updating review:', error);
    return NextResponse.json(
      { error: 'Error al actualizar reseña' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar reseña
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de reseña requerido' },
        { status: 400 }
      );
    }

    await prisma.review.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: 'Reseña eliminada correctamente' });
  } catch (error) {
    console.error('Error deleting review:', error);
    return NextResponse.json(
      { error: 'Error al eliminar reseña' },
      { status: 500 }
    );
  }
} 