import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Obtener productos o uno por id
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const product = await prisma.product.findUnique({
        where: { id: parseInt(id) },
        include: { category: true, reviews: true, orderItems: true },
      });

      if (!product) {
        return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
      }

      const approved = (product.reviews || []).filter(r => r.status === 'approved');
      const reviewsCount = approved.length;
      const rating = reviewsCount
        ? approved.reduce((s, r) => s + (r.rating || 0), 0) / reviewsCount
        : 0;

      return NextResponse.json({
        ...product,
        rating,
        reviewsCount,
      });
    }

    const products = await prisma.product.findMany({
      include: {
        category: true,
        reviews: true,
        orderItems: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const enriched = products.map((p) => {
      const approved = (p.reviews || []).filter(r => r.status === 'approved');
      const reviewsCount = approved.length;
      const rating = reviewsCount
        ? approved.reduce((s, r) => s + (r.rating || 0), 0) / reviewsCount
        : 0;

      return {
        ...p,
        rating,
        reviewsCount,
      };
    });

    return NextResponse.json(enriched);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Error al obtener productos' },
      { status: 500 }
    );
  }
}

// POST - Crear nuevo producto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, originalPrice, imageUrl, categoryId, status = 'active' } = body;

    // Validaciones
    if (!name || !description || !price || !categoryId) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        imageUrl: imageUrl || 'https://via.placeholder.com/400x300',
        status,
        categoryId: parseInt(categoryId),
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Error al crear producto' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar producto
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, description, price, originalPrice, imageUrl, categoryId, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de producto requerido' },
        { status: 400 }
      );
    }

    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: {
        name,
        description,
        price: price ? parseFloat(price) : undefined,
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        imageUrl,
        status,
        categoryId: categoryId ? parseInt(categoryId) : undefined,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Error al actualizar producto' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar producto
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de producto requerido' },
        { status: 400 }
      );
    }

    // Verificar si el producto tiene pedidos asociados
    const orderItems = await prisma.orderItem.findMany({
      where: { productId: parseInt(id) },
    });

    if (orderItems.length > 0) {
      // Si tiene pedidos asociados, usar eliminación lógica (cambiar estado a inactivo)
      const product = await prisma.product.update({
        where: { id: parseInt(id) },
        data: {
          status: 'inactive'
        },
        include: {
          category: true
        }
      });

      return NextResponse.json({ 
        message: 'Producto marcado como inactivo debido a pedidos asociados',
        product 
      });
    }

    // Si no tiene pedidos asociados, eliminar físicamente
    // Eliminar reseñas asociadas primero
    await prisma.review.deleteMany({
      where: { productId: parseInt(id) },
    });

    // Eliminar el producto
    await prisma.product.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Error al eliminar producto' },
      { status: 500 }
    );
  }
}
