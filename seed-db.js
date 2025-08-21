import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🌱 Poblando la base de datos...');

    // Crear categorías
    const webCategory = await prisma.category.upsert({
      where: { name: 'Páginas Web' },
      update: {},
      create: { name: 'Páginas Web', description: 'Sitios web profesionales y responsivos' }
    });

    const appCategory = await prisma.category.upsert({
      where: { name: 'Aplicaciones Web' },
      update: {},
      create: { name: 'Aplicaciones Web', description: 'Apps web interactivas y funcionales' }
    });

    const ecommerceCategory = await prisma.category.upsert({
      where: { name: 'E-commerce' },
      update: {},
      create: { name: 'E-commerce', description: 'Tiendas online y plataformas de venta' }
    });

    console.log('✅ Categorías creadas');

    // Crear usuarios
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@tienda.com' },
      update: {},
      create: {
        name: 'Administrador',
        email: 'admin@tienda.com',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        status: 'active'
      }
    });

    const customerUser = await prisma.user.upsert({
      where: { email: 'maria@email.com' },
      update: {},
      create: {
        name: 'María González',
        email: 'maria@email.com',
        password: await bcrypt.hash('password123', 10),
        role: 'customer',
        status: 'active'
      }
    });

    console.log('✅ Usuarios creados');

    // Crear productos
    const product1 = await prisma.product.upsert({
      where: { name: 'Sistema de Gestión Empresarial' },
      update: {},
      create: {
        name: 'Sistema de Gestión Empresarial',
        description: 'Sistema completo para gestión empresarial',
        price: 2499.00,
        imageUrl: 'https://via.placeholder.com/400x300',
        status: 'active',
        categoryId: appCategory.id
      }
    });

    const product2 = await prisma.product.upsert({
      where: { name: 'Tienda Online Premium' },
      update: {},
      create: {
        name: 'Tienda Online Premium',
        description: 'Tienda online completa con todas las funcionalidades',
        price: 1899.00,
        imageUrl: 'https://via.placeholder.com/400x300',
        status: 'active',
        categoryId: ecommerceCategory.id
      }
    });

    console.log('✅ Productos creados');

    // Crear pedido
    const order = await prisma.order.create({
      data: {
        userId: customerUser.id,
        total: 2499.00,
        status: 'completed',
        paymentStatus: 'paid'
      }
    });

    // Crear item de pedido
    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        productId: product1.id,
        quantity: 1,
        price: 2499.00
      }
    });

    console.log('✅ Pedidos creados');

    // Crear reseña
    await prisma.review.create({
      data: {
        userId: customerUser.id,
        productId: product1.id,
        rating: 5,
        comment: 'Excelente producto, muy recomendado',
        status: 'approved'
      }
    });

    console.log('✅ Reseñas creadas');

    console.log('🎉 Base de datos poblada exitosamente!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main(); 