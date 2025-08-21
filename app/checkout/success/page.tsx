'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface OrderDetails {
  id: number;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export default function CheckoutSuccessPage() {
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    
    if (orderId) {
      // En un entorno real, aquí harías una llamada a la API para obtener los detalles del pedido
      // Por ahora, simulamos los datos
      const mockOrderDetails: OrderDetails = {
        id: parseInt(orderId),
        status: 'processing',
        total: 843.37,
        createdAt: new Date().toISOString(),
        items: [
          {
            id: 1,
            name: 'Sistema E-commerce Completo',
            price: 299.00,
            quantity: 1
          },
          {
            id: 2,
            name: 'App Móvil de Delivery',
            price: 398.00,
            quantity: 2
          }
        ]
      };
      
      setOrderDetails(mockOrderDetails);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando detalles del pedido...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error al cargar el pedido</h2>
            <p className="text-gray-600 mb-6">{error || 'No se pudo cargar la información del pedido'}</p>
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Ir al Dashboard
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Mensaje de éxito */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              ¡Pago Completado Exitosamente!
            </h1>
            <p className="text-lg text-gray-600">
              Tu pedido #{orderDetails.id} ha sido procesado correctamente
            </p>
          </div>

          {/* Detalles del pedido */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Detalles del Pedido</h2>
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium text-green-800">
                  Estado: {orderDetails.status === 'processing' ? 'Procesando' : orderDetails.status}
                </span>
              </div>
            </div>

            {/* Productos del pedido */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Productos</h3>
              {orderDetails.items.map((item: OrderItem, index: number) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">Cantidad: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">€{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            {/* Resumen de precios */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total del Pedido</span>
                <span className="text-green-600">€{orderDetails.total.toFixed(2)}</span>
              </div>
              <p className="text-sm text-gray-600 text-center mt-2">
                Fecha: {new Date(orderDetails.createdAt).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>

          {/* Próximos pasos */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              📧 Próximos Pasos
            </h3>
            <div className="space-y-3 text-blue-800">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-800 text-sm font-bold">1</span>
                </div>
                <div>
                  <p className="font-medium">Email de Confirmación</p>
                  <p className="text-sm opacity-80">Recibirás un email con los detalles del pedido</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-800 text-sm font-bold">2</span>
                </div>
                <div>
                  <p className="font-medium">Enlaces de Descarga</p>
                  <p className="text-sm opacity-80">Acceso inmediato a todos los productos comprados</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-800 text-sm font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium">Soporte Técnico</p>
                  <p className="text-sm opacity-80">Nuestro equipo está disponible para ayudarte</p>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center"
            >
              Ver Mis Pedidos
            </Link>
            
            <Link
              href="/tienda"
              className="bg-white text-blue-600 border border-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors text-center"
            >
              Continuar Comprando
            </Link>
          </div>

          {/* Información adicional */}
          <div className="mt-8 text-center text-gray-600">
            <p className="mb-2">
              ¿Tienes alguna pregunta? No dudes en contactarnos
            </p>
            <Link href="/contacto" className="text-blue-600 hover:text-blue-800 underline">
              Contactar Soporte
            </Link>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
