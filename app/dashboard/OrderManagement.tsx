'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  category?: {
    name: string;
  };
}

interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  price: number;
  product?: Product;
}

interface Order {
  id: number;
  userId: number;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  user?: User;
  items?: OrderItem[];
}

export default function OrderManagement() {
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [newOrder, setNewOrder] = useState({
    userId: '',
    items: [{ productId: '', quantity: 1 }] as Array<{ productId: string; quantity: number }>,
    paymentStatus: 'pending',
    status: 'pending'
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/orders');
      if (!response.ok) {
        throw new Error('Error al obtener pedidos');
      }
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Error al cargar los pedidos');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
    fetchUsers();
  }, []);

  const filteredOrders = orders.filter(order => {
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    const matchesSearch = order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.items?.some((item: OrderItem) => item.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completado';
      case 'processing': return 'Procesando';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'refunded': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      const response = await fetch('/api/orders/status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      
      if (response.ok) {
        // Actualizar el estado local
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderId ? { ...order, status: newStatus } : order
          )
        );
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  const updateOrderStatusFromModal = async (orderId: number, newStatus: string) => {
    await updateOrderStatus(orderId, newStatus);
    // Actualizar el pedido seleccionado también
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({...selectedOrder, status: newStatus});
    }
  };

  const updatePaymentStatus = async (orderId: number, newPaymentStatus: string) => {
    try {
      const response = await fetch('/api/orders/status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, paymentStatus: newPaymentStatus }),
      });
      
      if (response.ok) {
        // Actualizar el estado local
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderId ? { ...order, paymentStatus: newPaymentStatus } : order
          )
        );
        // Actualizar el pedido seleccionado también
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({...selectedOrder, paymentStatus: newPaymentStatus});
        }
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Pedidos</h2>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="text-center py-16">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando pedidos...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Pedidos</h2>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center">
            <i className="ri-error-warning-line text-red-600 text-xl mr-3"></i>
            <div>
              <h3 className="text-red-800 font-medium">Error al cargar pedidos</h3>
              <p className="text-red-600 text-sm mt-1">{error}</p>
              <button 
                onClick={fetchOrders}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleCreateOrder = () => {
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setNewOrder({
      userId: '',
      items: [{ productId: '', quantity: 1 }],
      paymentStatus: 'pending',
      status: 'pending'
    });
  };

  const addItem = () => {
    setNewOrder(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1 }]
    }));
  };

  const removeItem = (index: number) => {
    setNewOrder(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    setNewOrder(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const calculateTotal = () => {
    return newOrder.items.reduce((total, item) => {
      const product = products.find((p: Product) => p.id === parseInt(item.productId));
      const price = product ? parseFloat(product.price.toString()) : 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const submitOrder = async () => {
    try {
      if (!newOrder.userId) {
        alert('Por favor selecciona un cliente');
        return;
      }
      if (newOrder.items.some(item => !item.productId)) {
        alert('Por favor selecciona productos válidos');
        return;
      }

      const orderData = {
        userId: parseInt(newOrder.userId),
        items: newOrder.items.map(item => ({
          productId: parseInt(item.productId),
          quantity: item.quantity
        })),
        total: calculateTotal(),
        status: newOrder.status,
        paymentStatus: newOrder.paymentStatus
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        alert('Pedido creado exitosamente');
        closeCreateModal();
        fetchOrders();
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Error al crear pedido');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Error al crear pedido');
    }
  };

  const handleDeleteOrder = async (orderId: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar este pedido?')) {
      try {
        const response = await fetch(`/api/orders?id=${orderId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          fetchOrders(); // Recargar pedidos
        } else {
          const errorData = await response.json();
          alert(errorData.error || 'Error al eliminar pedido');
        }
      } catch (error) {
        console.error('Error deleting order:', error);
        alert('Error al eliminar pedido');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Pedidos</h2>
        <button
          onClick={handleCreateOrder}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 cursor-pointer whitespace-nowrap"
        >
          <div className="w-5 h-5 flex items-center justify-center">
            <i className="ri-add-line"></i>
          </div>
          <span>Nuevo Pedido</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar pedidos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                  <i className="ri-search-line text-gray-400"></i>
                </div>
              </div>
            </div>
            
            <div className="lg:w-48">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendientes</option>
                <option value="processing">Procesando</option>
                <option value="completed">Completados</option>
                <option value="cancelled">Cancelados</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredOrders.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Pedido</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Cliente</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Productos</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Estado</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Pago</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Fecha</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <p className="font-medium text-gray-900">#{order.id}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200">
                          <Image 
                            src={order.user?.avatar || 'https://cdn-icons-png.flaticon.com/512/4555/4555030.png'} 
                            alt={order.user?.name || 'Usuario'}
                            width={32}
                            height={32}
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{order.user?.name || 'Usuario'}</p>
                          <p className="text-sm text-gray-500">{order.user?.email || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm text-gray-600">
                        {order.items?.map((item: OrderItem, index: number) => (
                          <div key={index}>
                            {item.product?.name || 'Producto'} x{item.quantity || 1}
                          </div>
                        )) || 'Sin productos'}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-gray-900">€{order.total || 0}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(order.paymentStatus || 'pending')}`}>
                        {order.paymentStatus === 'paid' ? 'Pagado' : order.paymentStatus === 'pending' ? 'Pendiente' : 'Reembolsado'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => openOrderDetails(order)}
                          className="p-1 text-blue-600 hover:text-blue-800 cursor-pointer" 
                          title="Ver detalles"
                        >
                          <i className="ri-eye-line"></i>
                        </button>
                        {order.status !== 'completed' && (
                          <button 
                            className="p-1 text-green-600 hover:text-green-800 cursor-pointer" 
                            title="Marcar como completado"
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                          >
                            <i className="ri-check-line"></i>
                          </button>
                        )}
                        {order.status !== 'cancelled' && (
                          <button 
                            className="p-1 text-yellow-600 hover:text-yellow-800 cursor-pointer" 
                            title="Cancelar pedido"
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                          >
                            <i className="ri-close-line"></i>
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-1 text-red-600 hover:text-red-800 cursor-pointer" 
                          title="Eliminar pedido"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-16">
              <i className="ri-inbox-line text-6xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay pedidos</h3>
              <p className="text-gray-500">
                {searchTerm || selectedStatus !== 'all' 
                  ? 'No se encontraron pedidos con los filtros aplicados' 
                  : 'Aún no hay pedidos registrados'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de detalles del pedido */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Detalles del Pedido #{selectedOrder.id}
                </h3>
                <button 
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Información del cliente */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <i className="ri-user-line mr-2"></i>
                    Información del Cliente
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                        <Image 
                          src={selectedOrder.user?.avatar || 'https://cdn-icons-png.flaticon.com/512/4555/4555030.png'} 
                          alt={selectedOrder.user?.name || 'Usuario'}
                          width={48}
                          height={48}
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{selectedOrder.user?.name || 'Usuario'}</p>
                        <p className="text-sm text-gray-500">{selectedOrder.user?.email || 'N/A'}</p>
                        <p className="text-sm text-gray-500">Rol: {selectedOrder.user?.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Información del pedido */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <i className="ri-shopping-cart-line mr-2"></i>
                    Información del Pedido
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">ID del Pedido:</span>
                      <span className="font-medium">#{selectedOrder.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fecha:</span>
                      <span className="font-medium">
                        {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Estado:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusText(selectedOrder.status)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Pago:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(selectedOrder.paymentStatus || 'pending')}`}>
                        {selectedOrder.paymentStatus === 'paid' ? 'Pagado' : selectedOrder.paymentStatus === 'pending' ? 'Pendiente' : 'Reembolsado'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-semibold">Total:</span>
                      <span className="font-bold text-lg text-gray-900">€{selectedOrder.total || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Productos del pedido */}
              <div className="mt-6">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <i className="ri-box-line mr-2"></i>
                  Productos ({selectedOrder.items?.length || 0})
                </h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Producto</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Cantidad</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Precio Unitario</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedOrder.items || []).map((item: OrderItem, index: number) => (
                        <tr key={index} className="border-t">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200">
                                <Image 
                                  src={item.product?.imageUrl || 'https://via.placeholder.com/50x50'} 
                                  alt={item.product?.name || 'Producto'}
                                  width={48}
                                  height={48}
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{item.product?.name || 'Producto'}</p>
                                <p className="text-sm text-gray-500">{item.product?.category?.name || 'Sin categoría'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="bg-gray-100 px-2 py-1 rounded text-sm font-medium">
                              {item.quantity || 1}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium">€{item.price || 0}</td>
                          <td className="py-3 px-4 font-semibold">€{(item.price || 0) * (item.quantity || 1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Acciones rápidas */}
              <div className="mt-6 flex flex-wrap gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cambiar Estado del Pedido
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['pending', 'processing', 'completed', 'cancelled'].map((status) => (
                      <button
                        key={status}
                        onClick={() => updateOrderStatusFromModal(selectedOrder.id, status)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          selectedOrder.status === status 
                            ? getStatusColor(status)
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                        disabled={selectedOrder.status === status}
                      >
                        {getStatusText(status)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado del Pago
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['pending', 'paid', 'refunded'].map((paymentStatus) => (
                      <button
                        key={paymentStatus}
                        onClick={() => updatePaymentStatus(selectedOrder.id, paymentStatus)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          selectedOrder.paymentStatus === paymentStatus 
                            ? getPaymentStatusColor(paymentStatus)
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                        disabled={selectedOrder.paymentStatus === paymentStatus}
                      >
                        {paymentStatus === 'paid' ? 'Pagado' : paymentStatus === 'pending' ? 'Pendiente' : 'Reembolsado'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Botón de cerrar */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={closeModal}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de crear pedido */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  <i className="ri-add-line mr-2"></i>
                  Crear Nuevo Pedido
                </h3>
                <button 
                  onClick={closeCreateModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>

              <div className="space-y-6">
                {/* Selección de cliente */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Seleccionar Cliente *
                  </label>
                  <select
                    value={newOrder.userId}
                    onChange={(e) => setNewOrder(prev => ({ ...prev, userId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Seleccionar cliente --</option>
                    {users.map((user: User) => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Productos */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Productos del Pedido *
                    </label>
                    <button
                      type="button"
                      onClick={addItem}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center"
                    >
                      <i className="ri-add-line mr-1"></i>
                      Agregar Producto
                    </button>
                  </div>

                  <div className="space-y-3">
                    {newOrder.items.map((item, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <select
                            value={item.productId}
                            onChange={(e) => updateItem(index, 'productId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">-- Seleccionar producto --</option>
                            {products.map((product: Product) => (
                              <option key={product.id} value={product.id}>
                                {product.name} - €{product.price}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="w-24">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Cant."
                          />
                        </div>
                        <div className="text-sm text-gray-600 min-w-[80px]">
                          €{(() => {
                            const product = products.find((p: Product) => p.id === parseInt(item.productId));
                            const price = product ? parseFloat(product.price.toString()) : 0;
                            return (price * item.quantity).toFixed(2);
                          })()}
                        </div>
                        {newOrder.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="p-2 text-red-600 hover:text-red-800"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Estados del pedido */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estado del Pedido
                    </label>
                    <select
                      value={newOrder.status}
                      onChange={(e) => setNewOrder(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="pending">Pendiente</option>
                      <option value="processing">Procesando</option>
                      <option value="completed">Completado</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estado del Pago
                    </label>
                    <select
                      value={newOrder.paymentStatus}
                      onChange={(e) => setNewOrder(prev => ({ ...prev, paymentStatus: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="pending">Pendiente</option>
                      <option value="paid">Pagado</option>
                      <option value="refunded">Reembolsado</option>
                    </select>
                  </div>
                </div>

                {/* Resumen del total */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total del Pedido:</span>
                    <span className="text-2xl font-bold text-blue-600">€{calculateTotal().toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {newOrder.items.length} producto{newOrder.items.length !== 1 ? 's' : ''}
                  </p>
                </div>

                {/* Botones de acción */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={closeCreateModal}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={submitOrder}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                  >
                    Crear Pedido
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
