import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Obtener todas las categorías
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        products: {
          select: {
            id: true,
            name: true,
            price: true,
            status: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    const response = NextResponse.json(categories);
    
    // Agregar headers de caché
    response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=600');
    response.headers.set('ETag', `"${Date.now()}"`);
    
    return response;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Error al obtener categorías' },
      { status: 500 }
    );
  }
}

// POST - Crear nueva categoría
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, status = 'active' } = body;

    // Validaciones básicas
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Nombre de categoría requerido' },
        { status: 400 }
      );
    }

    // Crear la categoría directamente y manejar errores de duplicados
    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        description: description?.trim() || '',
        status: status || 'active',
      },
    });

    const response = NextResponse.json(category, { status: 201 });
    
    // Invalidar caché
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    
    return response;
  } catch (error) {
    console.error('Error creating category:', error);
    
    // Manejar errores específicos de la base de datos
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint') || error.message.includes('Duplicate entry')) {
        return NextResponse.json(
          { error: 'Ya existe una categoría con ese nombre' },
          { status: 400 }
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
      { error: 'Error al crear categoría' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar categoría
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, description, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de categoría requerido' },
        { status: 400 }
      );
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Nombre de categoría requerido' },
        { status: 400 }
      );
    }

    // Verificar si existe la categoría
    const existingCategory = await prisma.category.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Categoría no encontrada' },
        { status: 404 }
      );
    }

    const category = await prisma.category.update({
      where: { id: parseInt(id) },
      data: {
        name: name.trim(),
        description: description?.trim() || '',
        status: status || 'active',
      },
    });

    const response = NextResponse.json(category);
    
    // Invalidar caché
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    
    return response;
  } catch (error) {
    console.error('Error updating category:', error);
    
    // Manejar errores de duplicados en actualización
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint') || error.message.includes('Duplicate entry')) {
        return NextResponse.json(
          { error: 'Ya existe otra categoría con ese nombre' },
          { status: 400 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Error al actualizar categoría' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar categoría
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de categoría requerido' },
        { status: 400 }
      );
    }

    // Verificar si existe la categoría
    const existingCategory = await prisma.category.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Categoría no encontrada' },
        { status: 404 }
      );
    }

    // Verificar si la categoría tiene productos asociados
    const products = await prisma.product.findMany({
      where: { categoryId: parseInt(id) },
    });

    if (products.length > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar una categoría que tiene productos asociados' },
        { status: 400 }
      );
    }

    await prisma.category.delete({
      where: { id: parseInt(id) },
    });

    const response = NextResponse.json({ message: 'Categoría eliminada correctamente' });
    
    // Invalidar caché
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    
    return response;
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { error: 'Error al eliminar categoría' },
      { status: 500 }
    );
  }
} 