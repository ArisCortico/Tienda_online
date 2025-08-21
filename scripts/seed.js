import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Poblando la base de datos...');

  // Crear categorías
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Páginas Web' },
      update: {},
      create: { name: 'Páginas Web', description: 'Sitios web profesionales y responsivos' }
    }),
    prisma.category.upsert({
      where: { name: 'Aplicaciones Web' },
      update: {},
      create: { name: 'Aplicaciones Web', description: 'Apps web interactivas y funcionales' }
    }),
    prisma.category.upsert({
      where: { name: 'E-commerce' },
      update: {},
      create: { name: 'E-commerce', description: 'Tiendas online y plataformas de venta' }
    }),
    prisma.category.upsert({
      where: { name: 'Bases de Datos' },
      update: {},
      create: { name: 'Bases de Datos', description: 'Sistemas de gestión de datos' }
    }),
    prisma.category.upsert({
      where: { name: 'Software Escritorio' },
      update: {},
      create: { name: 'Software Escritorio', description: 'Aplicaciones de escritorio personalizadas' }
    }),
    prisma.category.upsert({
      where: { name: 'Landing Pages' },
      update: {},
      create: { name: 'Landing Pages', description: 'Páginas de aterrizaje optimizadas' }
    })
  ]);

  console.log('✅ Categorías creadas');

  // Crear usuarios
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@tienda.com' },
      update: {},
              create: {
          name: 'Administrador',
          email: 'admin@tienda.com',
          password: await bcrypt.hash('admin123', 10),
          role: 'admin',
          status: 'active'
        }
    }),
    prisma.user.upsert({
      where: { email: 'maria@email.com' },
      update: {},
              create: {
          name: 'María González',
          email: 'maria@email.com',
          password: await bcrypt.hash('password123', 10),
          role: 'customer',
          status: 'active'
        }
    }),
    prisma.user.upsert({
      where: { email: 'carlos@email.com' },
      update: {},
              create: {
          name: 'Carlos Ruiz',
          email: 'carlos@email.com',
          password: await bcrypt.hash('password123', 10),
          role: 'customer',
          status: 'active'
        }
    })
  ]);

  console.log('✅ Usuarios creados');

  // Crear productos
  const products = await Promise.all([
    prisma.product.upsert({
      where: { name: 'Sistema de Gestión Empresarial' },
      update: {},
      create: {
        name: 'Sistema de Gestión Empresarial',
        description: 'Sistema completo para gestión empresarial',
        price: 2499.00,
        imageUrl: 'https://via.placeholder.com/400x300',
        status: 'active',
        categoryId: categories[1].id // Aplicaciones Web
      }
    }),
    prisma.product.upsert({
      where: { name: 'Tienda Online Premium' },
      update: {},
      create: {
        name: 'Tienda Online Premium',
        description: 'Tienda online completa con todas las funcionalidades',
        price: 1899.00,
        imageUrl: 'https://via.placeholder.com/400x300',
        status: 'active',
        categoryId: categories[2].id // E-commerce
      }
    }),
    prisma.product.upsert({
      where: { name: 'App de Reservas' },
      update: {},
      create: {
        name: 'App de Reservas',
        description: 'Aplicación para gestión de reservas y citas',
        price: 1699.00,
        imageUrl: 'https://via.placeholder.com/400x300',
        status: 'active',
        categoryId: categories[1].id // Aplicaciones Web
      }
    }),
    prisma.product.upsert({
      where: { name: 'Portal Inmobiliario' },
      update: {},
      create: {
        name: 'Portal Inmobiliario',
        description: 'Portal web para inmobiliarias',
        price: 2199.00,
        imageUrl: 'https://via.placeholder.com/400x300',
        status: 'active',
        categoryId: categories[0].id // Páginas Web
      }
    })
  ]);

  console.log('✅ Productos creados');

  // Crear pedidos
  const orders = await Promise.all([
    prisma.order.create({
      data: {
        userId: users[1].id, // María
        total: 2499.00,
        status: 'completed',
        paymentStatus: 'paid'
      }
    }),
    prisma.order.create({
      data: {
        userId: users[2].id, // Carlos
        total: 1899.00,
        status: 'processing',
        paymentStatus: 'paid'
      }
    })
  ]);

  console.log('✅ Pedidos creados');

  // Crear items de pedido
  await Promise.all([
    prisma.orderItem.create({
      data: {
        orderId: orders[0].id,
        productId: products[0].id,
        quantity: 1,
        price: 2499.00
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[1].id,
        productId: products[1].id,
        quantity: 1,
        price: 1899.00
      }
    })
  ]);

  console.log('✅ Items de pedido creados');

  // Crear reseñas
  await Promise.all([
    prisma.review.create({
      data: {
        userId: users[1].id,
        productId: products[0].id,
        rating: 5,
        comment: 'Excelente producto, muy recomendado',
        status: 'approved'
      }
    }),
    prisma.review.create({
      data: {
        userId: users[2].id,
        productId: products[1].id,
        rating: 4,
        comment: 'Muy buena calidad, cumple las expectativas',
        status: 'approved'
      }
    })
  ]);

  console.log('✅ Reseñas creadas');

  console.log('🎉 Base de datos poblada exitosamente!');
  console.log(`📊 Resumen:`);
  console.log(`   - ${categories.length} categorías`);
  console.log(`   - ${users.length} usuarios`);
  console.log(`   - ${products.length} productos`);
  console.log(`   - ${orders.length} pedidos`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 