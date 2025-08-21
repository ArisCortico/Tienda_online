import bcrypt from 'bcryptjs';

async function debugLogin() {
  const email = 'maria@email.com';
  const password = 'password123';
  
  console.log('🔍 Debug del login para:', email);
  console.log('🔐 Contraseña de prueba:', password);
  
  // Generar hash nuevo
  const newHash = await bcrypt.hash(password, 10);
  console.log('🔑 Hash nuevo generado:', newHash);
  
  // Verificar que funcione
  const isValidNew = await bcrypt.compare(password, newHash);
  console.log('✅ Contraseña válida con hash nuevo:', isValidNew);
  
  // Hash que debería estar en la BD
  const expectedHash = '$2b$10$ta7XzTyCIR4QSRE3tHLPPuYZQgAhuHy5bYQRQ/wx5HIcv5GY7obMO';
  console.log('🔑 Hash esperado en BD:', expectedHash);
  
  // Verificar con el hash esperado
  const isValidExpected = await bcrypt.compare(password, expectedHash);
  console.log('✅ Contraseña válida con hash esperado:', isValidExpected);
  
  // Probar con diferentes variaciones de la contraseña
  const variations = [
    'password123',
    'Password123',
    'PASSWORD123',
    'password 123',
    'password123 ',
    ' password123'
  ];
  
  console.log('\n🧪 Probando variaciones de contraseña:');
  for (const variation of variations) {
    const isValid = await bcrypt.compare(variation, expectedHash);
    console.log(`"${variation}" -> ${isValid ? '✅' : '❌'}`);
  }
}

debugLogin().catch(console.error);
