import { PrismaClient }  from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function fixAdmin() {
  try {
    console.log('🔧 Arreglando usuario administrador...\n');
    
    // Eliminar el admin actual
    await prisma.user.deleteMany({
      where: { email: 'admin@tienda.com' }
    });
    
    console.log('✅ Usuario admin anterior eliminado');
    
    // Crear nuevo hash de contraseña
    const hashedPassword = await bcrypt.hash('admin123', 10);
    console.log('✅ Nueva contraseña hasheada creada');
    
    // Crear nuevo usuario admin
    const adminUser = await prisma.user.create({
      data: {
        name: 'Administrador',
        email: 'admin@tienda.com',
        password: hashedPassword,
        role: 'admin',
        status: 'active'
      }
    });
    
    console.log('✅ Nuevo usuario admin creado:');
    console.log(`   📧 Email: ${adminUser.email}`);
    console.log(`   👤 Nombre: ${adminUser.name}`);
    console.log(`   🔑 Rol: ${adminUser.role}`);
    
    // Verificar que la contraseña funciona
    const isValid = await bcrypt.compare('admin123', adminUser.password);
    console.log(`\n🔐 Verificación de contraseña: ${isValid ? '✅ CORRECTA' : '❌ INCORRECTA'}`);
    
    if (isValid) {
      console.log('\n🎉 ¡LISTO! Ahora puedes usar estas credenciales:');
      console.log('   📧 Email: admin@tienda.com');
      console.log('   🔑 Contraseña: admin123');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixAdmin();
