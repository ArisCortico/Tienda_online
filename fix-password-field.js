import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';


const prisma = new PrismaClient();

async function fixPasswordField() {
  try {
    console.log('🔍 Verificando estructura de la tabla User...');
    
    // Verificar el usuario María
    const user = await prisma.user.findUnique({
      where: { email: 'maria@email.com' }
    });
    
    if (user) {
      console.log('👤 Usuario encontrado:', {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordLength: user.password?.length || 0,
        passwordStart: user.password?.substring(0, 20) || 'N/A'
      });
      
      // Generar nueva contraseña hasheada
      const newPassword = 'password123';
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      console.log('🔑 Nueva contraseña hasheada:', hashedPassword);
      console.log('📏 Longitud del hash:', hashedPassword.length);
      
      // Actualizar la contraseña
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      });
      
      console.log('✅ Contraseña actualizada exitosamente');
      console.log('🔍 Verificando actualización...');
      
      // Verificar que se actualizó
      const verifyUser = await prisma.user.findUnique({
        where: { id: user.id }
      });
      
      console.log('🔍 Usuario después de actualizar:', {
        passwordLength: verifyUser.password?.length || 0,
        passwordStart: verifyUser.password?.substring(0, 20) || 'N/A'
      });
      
      // Probar la contraseña
      const isValid = await bcrypt.compare(newPassword, verifyUser.password);
      console.log('✅ Contraseña válida:', isValid);
      
    } else {
      console.log('❌ Usuario no encontrado');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.message.includes('Data too long')) {
      console.log('🔧 El campo password es muy corto. Necesitamos alterar la tabla.');
      console.log('📝 Ejecuta en MySQL:');
      console.log('ALTER TABLE User MODIFY COLUMN password VARCHAR(255);');
    }
  } finally {
    await prisma.$disconnect();
  }
}

fixPasswordField();
