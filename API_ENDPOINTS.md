# API Endpoints del Dashboard

## 📋 Resumen de Endpoints Creados

### **1. Productos (`/api/products`)**

- **GET** - Obtener todos los productos
- **POST** - Crear nuevo producto
- **PUT** - Actualizar producto
- **DELETE** - Eliminar producto

### **2. Categorías (`/api/categories`)**

- **GET** - Obtener todas las categorías
- **POST** - Crear nueva categoría
- **PUT** - Actualizar categoría
- **DELETE** - Eliminar categoría

### **3. Usuarios (`/api/users`)**

- **GET** - Obtener todos los usuarios
- **POST** - Crear nuevo usuario
- **PUT** - Actualizar usuario
- **DELETE** - Eliminar usuario

### **4. Pedidos (`/api/orders`)**

- **GET** - Obtener todos los pedidos
- **POST** - Crear nuevo pedido
- **PUT** - Actualizar pedido
- **DELETE** - Eliminar pedido

### **5. Reseñas (`/api/reviews`)**

- **GET** - Obtener todas las reseñas
- **POST** - Crear nueva reseña
- **PUT** - Actualizar reseña
- **DELETE** - Eliminar reseña

### **6. Estadísticas del Dashboard (`/api/dashboard/stats`)**

- **GET** - Obtener estadísticas agregadas

### **7. Gestión de Reseñas (`/api/reviews/approve`)**

- **PUT** - Aprobar/rechazar reseña

### **8. Gestión de Pedidos (`/api/orders/status`)**

- **PUT** - Actualizar estado de pedido

---

## 🔧 Detalles de Implementación

### **Validaciones Implementadas:**

#### **Productos:**

- ✅ Campos requeridos: `name`, `description`, `price`, `categoryId`
- ✅ Verificación de pedidos asociados antes de eliminar
- ✅ Eliminación en cascada de reseñas

#### **Categorías:**

- ✅ Nombre único (case-insensitive)
- ✅ Verificación de productos asociados antes de eliminar

#### **Usuarios:**

- ✅ Email único (case-insensitive)
- ✅ Encriptación de contraseñas con bcrypt
- ✅ Verificación de pedidos asociados antes de eliminar
- ✅ Ocultación de contraseñas en respuestas

#### **Pedidos:**

- ✅ Cálculo automático del total
- ✅ Transacciones para crear pedido + items
- ✅ Validación de productos existentes

#### **Reseñas:**

- ✅ Rating entre 1-5
- ✅ Una reseña por usuario por producto
- ✅ Estados: pending, approved, rejected

### **Funcionalidades Especiales:**

#### **Dashboard Stats (`/api/dashboard/stats`):**

- 📊 Total de usuarios, productos, pedidos
- 💰 Ingresos totales y promedio por pedido
- 📈 Productos más vendidos
- ⏰ Pedidos recientes
- 👥 Usuarios activos (últimos 30 días)
- ⭐ Reseñas pendientes
- 📊 Tasa de completación de pedidos

#### **Gestión de Estados:**

- **Pedidos:** pending, processing, completed, cancelled
- **Pagos:** pending, paid, failed, refunded
- **Reseñas:** pending, approved, rejected
- **Productos:** active, inactive
- **Categorías:** active, inactive
- **Usuarios:** active, inactive

---

## 🚀 Uso de los Endpoints

### **Ejemplo: Crear Producto**

```javascript
const response = await fetch("/api/products", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "Nuevo Producto",
    description: "Descripción del producto",
    price: 99.99,
    categoryId: 1,
    status: "active",
  }),
});
```

### **Ejemplo: Actualizar Estado de Pedido**

```javascript
const response = await fetch("/api/orders/status", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    id: 1,
    status: "completed",
    paymentStatus: "paid",
  }),
});
```

### **Ejemplo: Aprobar Reseña**

```javascript
const response = await fetch("/api/reviews/approve", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    id: 1,
    status: "approved",
  }),
});
```

---

## 🔒 Seguridad Implementada

- ✅ Encriptación de contraseñas con bcrypt
- ✅ Validación de datos de entrada
- ✅ Verificación de integridad referencial
- ✅ Manejo de errores con mensajes descriptivos
- ✅ Ocultación de datos sensibles en respuestas
- ✅ Transacciones para operaciones complejas

---

## 📊 Endpoints de Estadísticas

### **Dashboard Stats Response:**

```json
{
  "totalUsers": 10,
  "totalProducts": 25,
  "totalOrders": 50,
  "totalRevenue": 5000.00,
  "recentOrders": [...],
  "topProducts": [...],
  "pendingReviews": 5,
  "activeUsers": 8,
  "averageOrderValue": 100.00,
  "completionRate": 85.5
}
```

---

## ✅ Estado de Implementación

**Completado al 100%:**

- ✅ Todos los endpoints CRUD básicos
- ✅ Endpoints especializados para gestión
- ✅ Validaciones y seguridad
- ✅ Manejo de errores
- ✅ Documentación completa

**Listo para usar en el dashboard!** 🎉
