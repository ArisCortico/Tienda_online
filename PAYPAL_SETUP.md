# 🚀 Configuración de PayPal para Pagos

## 📋 Requisitos Previos

1. **Cuenta de PayPal Business**: Crear cuenta en [paypal.com](https://paypal.com)
2. **Base de datos**: MySQL configurado con Prisma
3. **Variables de entorno**: Archivo `.env.local` configurado

## 🔑 Configuración de Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con:

```bash
# PayPal Configuration
NEXT_PUBLIC_PAYPAL_CLIENT_ID=TU_CLIENT_ID_AQUI

# Database
DATABASE_URL="mysql://username:password@localhost:3306/database_name"

# JWT Secret
JWT_SECRET=tu_jwt_secret_aqui

# Environment
NODE_ENV=development
```

## 🎯 Obtener Claves de PayPal

### 1. **PayPal Developer Dashboard**

1. Ve a [developer.paypal.com](https://developer.paypal.com)
2. Inicia sesión con tu cuenta de PayPal Business
3. Ve a **My Apps & Credentials**

### 2. **Crear Nueva App**

1. Haz clic en **Create App**
2. Dale un nombre descriptivo (ej: "Mi Tienda Digital")
3. Selecciona **Business** como tipo de cuenta
4. Haz clic en **Create App**

### 3. **Obtener Client ID**

1. Después de crear la app, verás tu **Client ID**
2. Copia este valor (empieza con algo como `Abc123...`)
3. Pégala en tu archivo `.env.local`

## 🔗 Configurar Webhook (Opcional)

### 1. **Crear Webhook en PayPal**

1. En Developer Dashboard → **Webhooks**
2. Haz clic en **Add Webhook**
3. **Event Types**: Selecciona:
   - `PAYMENT.CAPTURE.COMPLETED`
   - `PAYMENT.CAPTURE.DENIED`
   - `PAYMENT.CAPTURE.REFUNDED`
4. **Webhook URL**: `https://tu-dominio.com/api/payments/paypal/webhook`

## 🧪 Probar la Integración

### 1. **Cuentas de Prueba de PayPal**

```bash
# Cuenta de comprador (sandbox)
Email: sb-buyer@business.example.com
Password: password123

# Cuenta de vendedor (tu cuenta sandbox)
Email: sb-business@business.example.com
Password: password123
```

### 2. **Flujo de Prueba**

1. Agrega productos al carrito
2. Ve a `/checkout`
3. Haz clic en "Pay with PayPal"
4. Inicia sesión con cuenta sandbox
5. Completa el pago
6. Verifica redirección a `/checkout/success`

## 🔧 Configuración del Middleware

El middleware ya está configurado para proteger las rutas de PayPal:

```typescript
// middleware.ts
const PROTECTED_API_MUTATIONS = [
  "/api/products",
  "/api/categories",
  "/api/users",
  "/api/orders",
  "/api/reviews",
  "/api/payments/paypal", // ✅ Ruta de PayPal protegida
];
```

## 📱 Componentes Implementados

### 1. **PayPalCheckout.tsx**

- Botones de PayPal integrados
- Validación de datos
- Manejo de errores
- Estados de carga

### 2. **Páginas de Checkout**

- `/checkout` - Formulario de pago con PayPal
- `/checkout/success` - Confirmación exitosa

### 3. **APIs de Pago**

- `/api/payments/paypal` - Crear y confirmar pedidos

## 🚨 Solución de Problemas

### **Error: "PayPal is not defined"**

```bash
# Verificar que las dependencias estén instaladas
npm install @paypal/react-paypal-js
```

### **Error: "Invalid Client ID"**

```bash
# Verificar variable de entorno
echo $NEXT_PUBLIC_PAYPAL_CLIENT_ID
```

### **Error: "Payment failed"**

- Usar cuentas sandbox válidas
- Verificar logs del servidor
- Revisar configuración de la app

## 🔒 Seguridad

### **Variables de Entorno**

- ✅ **NUNCA** commits Client ID
- ✅ Usar `.env.local` (ya en .gitignore)
- ✅ Rotar claves regularmente

### **Validaciones**

- ✅ Verificar usuario autenticado
- ✅ Validar productos existentes
- ✅ Calcular totales en servidor
- ✅ Verificar estado del pago

## 📊 Monitoreo

### **Logs de PayPal**

1. Developer Dashboard → **Logs**
2. Filtrar por tipo de evento
3. Revisar errores y fallos

### **Logs de la Aplicación**

```bash
# Ver logs en tiempo real
npm run dev

# Buscar errores de pago
grep -r "payment" logs/
```

## 🚀 Despliegue a Producción

### 1. **Actualizar Variables**

```bash
# Cambiar a Client ID de producción
NEXT_PUBLIC_PAYPAL_CLIENT_ID=TU_CLIENT_ID_PRODUCCION
```

### 2. **Configurar Webhook de Producción**

- URL: `https://tu-dominio.com/api/payments/paypal/webhook`
- Eventos: Mismos que en desarrollo

### 3. **Verificar SSL**

- Certificado SSL válido
- HTTPS obligatorio
- Redirección HTTP → HTTPS

## 💰 Comisiones de PayPal

### **Estructura de Comisiones**

- **Transacciones nacionales**: 2.9% + €0.35
- **Transacciones internacionales**: 4.4% + €0.35
- **Sin costos mensuales** ni de configuración

### **Ejemplo de Comisión**

```
Pago del usuario: €100.00
Comisión PayPal: -€3.25 (2.9% + €0.35)
Tu ganancia: €96.75
```

## 📞 Soporte

### **PayPal Support**

- [Documentación oficial](https://developer.paypal.com/docs)
- [Soporte técnico](https://www.paypal.com/support)
- [Comunidad](https://developer.paypal.com/community)

### **Problemas del Proyecto**

- Revisar logs del servidor
- Verificar configuración de BD
- Comprobar variables de entorno

---

## ✅ Checklist de Configuración

- [ ] Cuenta de PayPal Business creada
- [ ] App creada en Developer Dashboard
- [ ] Client ID obtenido
- [ ] Variables de entorno configuradas
- [ ] Base de datos funcionando
- [ ] Pruebas con cuentas sandbox
- [ ] Middleware configurado
- [ ] Componentes funcionando
- [ ] Logs funcionando
- [ ] Despliegue a producción

**¡Listo para recibir pagos con PayPal! 🎉**

## 🔄 Ventajas de PayPal vs Stripe

### **PayPal**

- ✅ **Más conocido** por los usuarios
- ✅ **Sin costos mensuales**
- ✅ **Integración más simple**
- ✅ **Soporte en español**
- ✅ **Acepta tarjetas y cuentas PayPal**

### **Stripe**

- ❌ **Menos conocido** por usuarios finales
- ❌ **Costos mensuales** en algunos planes
- ❌ **Integración más compleja**
- ❌ **Soporte principalmente en inglés**
- ✅ **Más opciones de personalización**
