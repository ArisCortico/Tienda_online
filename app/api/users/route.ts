import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// GET - Obtener todos los usuarios
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        orders: {
          select: {
            id: true,
            total: true,
            status: true,
            createdAt: true,
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Ocultar contraseñas de la respuesta
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    return NextResponse.json(usersWithoutPasswords);
  } catch (error) {
    console.error('Error fetching users:', error);
    
    // Intentar obtener solo usuarios básicos si falla con relaciones
    try {
      const basicUsers = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          avatar: true,
          lastLogin: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      
      return NextResponse.json(basicUsers);
    } catch (fallbackError) {
      console.error('Error en fallback:', fallbackError);
      return NextResponse.json(
        { error: 'Error al obtener usuarios' },
        { status: 500 }
      );
    }
  }
}

// POST - Crear nuevo usuario
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role = 'customer', status = 'active' } = body;

    // Validaciones
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role,
        status,
      },
    });

    // Ocultar contraseña de la respuesta
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    
    // Manejar errores específicos de la base de datos
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint') || error.message.includes('Duplicate entry')) {
        return NextResponse.json(
          { error: 'Ya existe un usuario con ese email' },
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
      { error: 'Error al crear usuario' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar usuario
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, email, password, role, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de usuario requerido' },
        { status: 400 }
      );
    }

    const updateData: any = {
      name: name?.trim(),
      email: email?.trim().toLowerCase(),
      role,
      status,
    };

    // Solo actualizar contraseña si se proporciona
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    // Ocultar contraseña de la respuesta
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error('Error updating user:', error);
    
    // Manejar errores de duplicados en actualización
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint') || error.message.includes('Duplicate entry')) {
        return NextResponse.json(
          { error: 'Ya existe otro usuario con ese email' },
          { status: 400 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Error al actualizar usuario' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar usuario
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de usuario requerido' },
        { status: 400 }
      );
    }

    // Verificar si el usuario tiene pedidos asociados
    const orders = await prisma.order.findMany({
      where: { userId: parseInt(id) },
    });

    if (orders.length > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar un usuario que tiene pedidos asociados' },
        { status: 400 }
      );
    }

    // Eliminar reseñas asociadas primero
    await prisma.review.deleteMany({
      where: { userId: parseInt(id) },
    });

    // Eliminar el usuario
    await prisma.user.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Error al eliminar usuario' },
      { status: 500 }
    );
  }
} 