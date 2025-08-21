import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedDashboardData() {
  try {
    console.log('🌱 Iniciando la creación de datos del dashboard...');

    // 1. Crear categorías
    console.log('📁 Creando categorías...');
    const categories = await Promise.all([
      prisma.category.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'Páginas Web',
          description: 'Diseño y desarrollo de sitios web profesionales'
        }
      }),
      prisma.category.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'Aplicaciones Web',
          description: 'Desarrollo de aplicaciones web interactivas'
        }
      }),
      prisma.category.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'E-commerce',
          description: 'Tiendas online y soluciones de comercio electrónico'
        }
      }),
      prisma.category.upsert({
        where: { id: 4 },
        update: {},
        create: {
          name: 'Aplicaciones Móviles',
          description: 'Desarrollo de apps para iOS y Android'
        }
      })
    ]);
    console.log(`✅ ${categories.length} categorías creadas`);

    // 2. Crear productos
    console.log('📦 Creando productos...');
    
    // Mapear categorías por nombre para usar IDs reales
    const categoryMap = {
      'Páginas Web': categories[0].id,
      'Aplicaciones Web': categories[1].id,
      'E-commerce': categories[2].id,
      'Aplicaciones Móviles': categories[3].id
    };
    
    const products = [
      {
        name: 'Sistema de Gestión Empresarial',
        description: 'Plataforma completa para la gestión de empresas con módulos de CRM, inventario y facturación',
        price: 2499.00,
        originalPrice: 2999.00,
        categoryId: categoryMap['Aplicaciones Web'],
        imageUrl: 'https://via.placeholder.com/400x300/3B82F6/ffffff?text=Sistema+ERP',
        status: 'active'
      },
      {
        name: 'Landing Page Profesional',
        description: 'Página web de destino optimizada para conversión con diseño responsive',
        price: 299.00,
        originalPrice: 399.00,
        categoryId: categoryMap['Páginas Web'],
        imageUrl: 'https://via.placeholder.com/400x300/10B981/ffffff?text=Landing+Page',
        status: 'active'
      },
      {
        name: 'Sistema CRM Avanzado',
        description: 'Gestión de relaciones con clientes, seguimiento de ventas y automatización de marketing',
        price: 1299.00,
        originalPrice: 1599.00,
        categoryId: categoryMap['Aplicaciones Web'],
        imageUrl: 'https://via.placeholder.com/400x300/8B5CF6/ffffff?text=Sistema+CRM',
        status: 'active'
      },
      {
        name: 'Tienda Online Premium',
        description: 'E-commerce completo con gestión de inventario, pagos y envíos',
        price: 899.00,
        originalPrice: 1199.00,
        categoryId: categoryMap['E-commerce'],
        imageUrl: 'https://via.placeholder.com/400x300/EF4444/ffffff?text=E-commerce',
        status: 'active'
      },
      {
        name: 'App Móvil Nativa',
        description: 'Aplicación móvil multiplataforma para iOS y Android',
        price: 1899.00,
        originalPrice: 2299.00,
        categoryId: categoryMap['Aplicaciones Móviles'],
        imageUrl: 'https://via.placeholder.com/400x300/F59E0B/ffffff?text=App+Movil',
        status: 'active'
      },
      {
        name: 'Dashboard Analytics',
        description: 'Panel de control con métricas y análisis de datos en tiempo real',
        price: 799.00,
        originalPrice: 999.00,
        categoryId: categoryMap['Aplicaciones Web'],
        imageUrl: 'https://via.placeholder.com/400x300/06B6D4/ffffff?text=Dashboard',
        status: 'active'
      }
    ];

    const createdProducts = [];
    for (const product of products) {
      const createdProduct = await prisma.product.create({
        data: product
      });
      createdProducts.push(createdProduct);
    }
    console.log(`✅ ${products.length} productos creados`);

    // 3. Crear usuarios
    console.log('👥 Creando usuarios...');
    const users = [
      {
        name: 'Juan Pérez',
        email: 'juan@empresa.com',
        password: 'password123',
        role: 'customer'
      },
      {
        name: 'María García',
        email: 'maria@startup.com',
        password: 'password123',
        role: 'customer'
      },
      {
        name: 'Carlos Rodríguez',
        email: 'carlos@tech.com',
        password: 'password123',
        role: 'customer'
      },
      {
        name: 'Ana Martínez',
        email: 'ana@consultora.com',
        password: 'password123',
        role: 'customer'
      },
      {
        name: 'Luis Fernández',
        email: 'luis@agencia.com',
        password: 'password123',
        role: 'customer'
      }
    ];

    const createdUsers = [];
    for (const userData of users) {
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });
      
      if (!existingUser) {
        const user = await prisma.user.create({
          data: userData
        });
        createdUsers.push(user);
      } else {
        createdUsers.push(existingUser);
      }
    }
    console.log(`✅ ${users.length} usuarios creados`);

    // 4. Crear pedidos con diferentes estados y fechas
    console.log('🛍 Creando pedidos...');
    
    // Mapear productos por nombre para usar IDs reales
    const productMap = {
      'Sistema de Gestión Empresarial': createdProducts[0].id,
      'Landing Page Profesional': createdProducts[1].id,
      'Sistema CRM Avanzado': createdProducts[2].id,
      'Tienda Online Premium': createdProducts[3].id,
      'App Móvil Nativa': createdProducts[4].id,
      'Dashboard Analytics': createdProducts[5].id
    };
    
    const orders = [
      {
        userId: createdUsers[0].id,
        total: 2499.00,
        status: 'completed',
        paymentStatus: 'paid',
        createdAt: new Date('2024-07-15'),
        items: [{ productId: productMap['Sistema de Gestión Empresarial'], quantity: 1, price: 2499.00 }]
      },
      {
        userId: createdUsers[1].id,
        total: 598.00,
        status: 'completed',
        paymentStatus: 'paid',
        createdAt: new Date('2024-07-20'),
        items: [
          { productId: productMap['Landing Page Profesional'], quantity: 2, price: 299.00 }
        ]
      },
      {
        userId: createdUsers[2].id,
        total: 1299.00,
        status: 'processing',
        paymentStatus: 'paid',
        createdAt: new Date('2024-08-01'),
        items: [{ productId: productMap['Sistema CRM Avanzado'], quantity: 1, price: 1299.00 }]
      },
      {
        userId: createdUsers[3].id,
        total: 1798.00,
        status: 'processing',
        paymentStatus: 'paid',
        createdAt: new Date('2024-08-05'),
        items: [
          { productId: productMap['Tienda Online Premium'], quantity: 1, price: 899.00 },
          { productId: productMap['Dashboard Analytics'], quantity: 1, price: 799.00 },
          { productId: productMap['Landing Page Profesional'], quantity: 1, price: 299.00 }
        ]
      },
      {
        userId: createdUsers[4].id,
        total: 1899.00,
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: new Date('2024-08-10'),
        items: [{ productId: productMap['App Móvil Nativa'], quantity: 1, price: 1899.00 }]
      },
      {
        userId: createdUsers[0].id,
        total: 1098.00,
        status: 'completed',
        paymentStatus: 'paid',
        createdAt: new Date('2024-08-11'),
        items: [
          { productId: productMap['Landing Page Profesional'], quantity: 1, price: 299.00 },
          { productId: productMap['Dashboard Analytics'], quantity: 1, price: 799.00 }
        ]
      },
      {
        userId: createdUsers[1].id,
        total: 899.00,
        status: 'cancelled',
        paymentStatus: 'refunded',
        createdAt: new Date('2024-08-12'),
        items: [{ productId: productMap['Tienda Online Premium'], quantity: 1, price: 899.00 }]
      },
      {
        userId: createdUsers[2].id,
        total: 2499.00,
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: new Date('2024-08-13'),
        items: [{ productId: productMap['Sistema de Gestión Empresarial'], quantity: 1, price: 2499.00 }]
      }
    ];

    const createdOrders = [];
    for (const orderData of orders) {
      // Crear el pedido
      const order = await prisma.order.create({
        data: {
          userId: orderData.userId,
          total: orderData.total,
          status: orderData.status,
          paymentStatus: orderData.paymentStatus,
          createdAt: orderData.createdAt
        }
      });
      
      createdOrders.push(order);

      // Crear los items del pedido
      for (const item of orderData.items) {
        await prisma.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }
        });
      }
    }
    console.log(`✅ ${orders.length} pedidos creados con sus items`);

    // 5. Crear algunas reseñas
    console.log('⭐ Creando reseñas...');
    const reviews = [
      {
        userId: createdUsers[0].id,
        productId: productMap['Sistema de Gestión Empresarial'],
        rating: 5,
        comment: 'Excelente sistema, muy completo y fácil de usar',
        status: 'approved'
      },
      {
        userId: createdUsers[1].id,
        productId: productMap['Landing Page Profesional'],
        rating: 4,
        comment: 'Muy buena landing page, cumplió nuestras expectativas',
        status: 'approved'
      },
      {
        userId: createdUsers[2].id,
        productId: productMap['Sistema CRM Avanzado'],
        rating: 5,
        comment: 'El CRM nos ha ayudado mucho a organizar nuestros clientes',
        status: 'approved'
      },
      {
        userId: createdUsers[3].id,
        productId: productMap['Tienda Online Premium'],
        rating: 4,
        comment: 'Tienda online funcional, algunas mejoras por hacer',
        status: 'pending'
      },
      {
        userId: createdUsers[4].id,
        productId: productMap['App Móvil Nativa'],
        rating: 5,
        comment: 'App increíble, funciona perfectamente en ambas plataformas',
        status: 'approved'
      },
      {
        userId: createdUsers[0].id,
        productId: productMap['Dashboard Analytics'],
        rating: 4,
        comment: 'Muy útil para analizar nuestros datos, interfaz intuitiva',
        status: 'pending'
      }
    ];

    for (const reviewData of reviews) {
      await prisma.review.create({
        data: reviewData
      });
    }
    console.log(`✅ ${reviews.length} reseñas creadas`);

    console.log('🎉 ¡Datos del dashboard creados exitosamente!');
    
    // Mostrar resumen
    console.log('\n📊 Resumen de datos creados:');
    console.log(`- ${categories.length} categorías`);
    console.log(`- ${products.length} productos`);
    console.log(`- ${users.length} usuarios`);
    console.log(`- ${orders.length} pedidos`);
    console.log(`- ${reviews.length} reseñas`);

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    console.log(`- Ingresos totales: €${totalRevenue.toFixed(2)}`);

  } catch (error) {
    console.error('❌ Error creando datos del dashboard:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  seedDashboardData()
    .then(() => {
      console.log('✅ Script completado exitosamente');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error ejecutando script:', error);
      process.exit(1);
    });
}

module.exports = { seedDashboardData };
