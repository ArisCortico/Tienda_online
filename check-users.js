import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('🔍 Verificando usuarios en la base de datos...\n');
    
    // Obtener todos los usuarios
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true
      }
    });

    if (users.length === 0) {
      console.log('❌ No hay usuarios en la base de datos');
      return;
    }

    console.log('✅ Usuarios encontrados:');
    console.log('=======================');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   👤 Rol: ${user.role}`);
      console.log(`   📊 Estado: ${user.status}`);
      console.log(`   📅 Creado: ${user.createdAt}`);
      console.log('   -------------------');
    });

    // Verificar la contraseña del admin específicamente
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@tienda.com' }
    });

    if (adminUser) {
      console.log('\n🔐 Verificando contraseña del admin...');
      
      // Probar diferentes contraseñas posibles
      const possiblePasswords = ['admin123', 'password123', '123456', 'admin'];
      
      for (const pwd of possiblePasswords) {
        const isValid = await bcrypt.compare(pwd, adminUser.password);
        console.log(`   "${pwd}": ${isValid ? '✅ CORRECTA' : '❌ Incorrecta'}`);
        if (isValid) break;
      }
    } else {
      console.log('\n❌ No se encontró usuario admin@tienda.com');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
