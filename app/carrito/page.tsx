
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

interface CartItem {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  quantity: number;
  downloadLink: string;
}

export default function CarritoPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 1,
      name: "Sistema E-commerce Completo",
      price: 299,
      originalPrice: 399,
      image: "https://readdy.ai/api/search-image?query=modern%20ecommerce%20dashboard%20interface%20with%20clean%20design%2C%20professional%20software%20interface%2C%20blue%20and%20white%20color%20scheme%2C%20minimalist%20layout%2C%20digital%20product%20visualization&width=300&height=200&seq=cart1&orientation=landscape",
      category: "E-commerce",
      quantity: 1,
      downloadLink: "/downloads/ecommerce-system.zip"
    },
    {
      id: 2,
      name: "App Móvil de Delivery",
      price: 199,
      image: "https://readdy.ai/api/search-image?query=mobile%20delivery%20app%20interface%20mockup%2C%20food%20delivery%20application%20design%2C%20smartphone%20screen%20with%20app%2C%20modern%20mobile%20ui%20design%2C%20clean%20interface&width=300&height=200&seq=cart2&orientation=landscape",
      category: "Apps",
      quantity: 2,
      downloadLink: "/downloads/delivery-app.zip"
    },
    {
      id: 3,
      name: "Dashboard Analítico Avanzado",
      price: 149,
      image: "https://readdy.ai/api/search-image?query=analytics%20dashboard%20interface%20with%20charts%20and%20graphs%2C%20data%20visualization%20software%2C%20modern%20business%20intelligence%20tool%2C%20clean%20professional%20design&width=300&height=200&seq=cart3&orientation=landscape",
      category: "Bases de Datos",
      quantity: 1,
      downloadLink: "/downloads/analytics-dashboard.zip"
    }
  ]);

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity === 0) {
      removeItem(id);
      return;
    }
    setCartItems(cartItems.map(item => 
      item.id === id ? { ...item, quantity: newQuantity } : item
    ));
  };

  const removeItem = (id: number) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  const applyPromoCode = () => {
    const validCodes = {
      'DESCUENTO10': 10,
      'PRIMERA20': 20,
      'ESTUDIANTE15': 15
    };
    
    if (validCodes[promoCode as keyof typeof validCodes]) {
      setAppliedPromo(promoCode);
      setDiscount(validCodes[promoCode as keyof typeof validCodes]);
      setPromoCode('');
    }
  };

  const removePromoCode = () => {
    setAppliedPromo('');
    setDiscount(0);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount;

  const handleCheckout = async () => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsProcessing(false);
    alert('¡Compra procesada exitosamente! Recibirás los enlaces de descarga por email.');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tu Carrito de Compras</h1>
          <p className="text-gray-600">Revisa tus productos antes de finalizar la compra</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <i className="ri-shopping-cart-line text-4xl text-gray-400"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Tu carrito está vacío</h3>
            <p className="text-gray-600 mb-6">Explora nuestros productos y encuentra el perfecto para ti</p>
            <Link href="/tienda" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer">
              <i className="ri-store-2-line mr-2"></i>
              Ir a la Tienda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Lista de productos */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-start gap-4">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-24 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-600">{item.category}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                        >
                          <i className="ri-delete-bin-line text-lg"></i>
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
                          >
                            <i className="ri-subtract-line"></i>
                          </button>
                          <span className="font-medium min-w-[2rem] text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
                          >
                            <i className="ri-add-line"></i>
                          </button>
                        </div>
                        
                        <div className="text-right">
                          {item.originalPrice && (
                            <p className="text-sm text-gray-500 line-through">${item.originalPrice * item.quantity}</p>
                          )}
                          <p className="font-bold text-lg text-blue-600">${item.price * item.quantity}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumen del pedido */}
            <div className="space-y-6">
              {/* Código promocional */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Código Promocional</h3>
                {appliedPromo ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div>
                      <p className="font-medium text-green-800">{appliedPromo}</p>
                      <p className="text-sm text-green-600">{discount}% de descuento aplicado</p>
                    </div>
                    <button
                      onClick={removePromoCode}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <i className="ri-close-line"></i>
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="Ingresa tu código"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                    <button
                      onClick={applyPromoCode}
                      disabled={!promoCode}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                )}
                <div className="mt-3 text-xs text-gray-500">
                  <p>Códigos disponibles: DESCUENTO10, PRIMERA20, ESTUDIANTE15</p>
                </div>
              </div>

              {/* Resumen de precios */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Resumen del Pedido</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} productos)</span>
                    <span className="font-medium">${subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Descuento ({discount}%)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-blue-600">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full mt-6 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center"
                >
                  <i className="ri-secure-payment-line mr-2"></i>
                  Proceder al Checkout
                </Link>

                <div className="mt-4 flex items-center justify-center text-sm text-gray-500">
                  <i className="ri-shield-check-line mr-1"></i>
                  Compra 100% segura
                </div>
              </div>

              {/* Beneficios */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">¿Por qué elegirnos?</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className="ri-download-cloud-2-line text-blue-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Descarga Inmediata</p>
                      <p className="text-sm text-gray-600">Acceso instantáneo tras la compra</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className="ri-customer-service-2-line text-blue-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Soporte 24/7</p>
                      <p className="text-sm text-gray-600">Ayuda cuando la necesites</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className="ri-refresh-line text-blue-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Actualizaciones Gratis</p>
                      <p className="text-sm text-gray-600">Mejoras incluidas por 1 año</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Productos recomendados */}
        {cartItems.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">También te puede interesar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  name: "CRM Empresarial",
                  price: 179,
                  originalPrice: 249,
                  image: "https://readdy.ai/api/search-image?query=professional%20CRM%20software%20interface%2C%20customer%20relationship%20management%20dashboard%2C%20business%20software%20design%2C%20clean%20modern%20interface&width=300&height=200&seq=rec1&orientation=landscape",
                  category: "CRM"
                },
                {
                  name: "Sistema de Inventario",
                  price: 129,
                  image: "https://readdy.ai/api/search-image?query=inventory%20management%20system%20interface%2C%20warehouse%20management%20software%2C%20stock%20control%20dashboard%2C%20professional%20business%20tool&width=300&height=200&seq=rec2&orientation=landscape",
                  category: "Inventario"
                },
                {
                  name: "Plataforma de Cursos",
                  price: 199,
                  image: "https://readdy.ai/api/search-image?query=online%20learning%20platform%20interface%2C%20course%20management%20system%2C%20educational%20software%20dashboard%2C%20modern%20e-learning%20design&width=300&height=200&seq=rec3&orientation=landscape",
                  category: "Educación"
                },
                {
                  name: "App de Finanzas",
                  price: 89,
                  image: "https://readdy.ai/api/search-image?query=financial%20management%20app%20interface%2C%20personal%20finance%20software%2C%20budget%20tracking%20application%2C%20clean%20mobile%20design&width=300&height=200&seq=rec4&orientation=landscape",
                  category: "Finanzas"
                }
              ].map((product, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-32 object-cover object-top"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{product.category}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
                    <div className="flex items-center justify-between">
                      <div>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-500 line-through mr-2">${product.originalPrice}</span>
                        )}
                        <span className="font-bold text-blue-600">${product.price}</span>
                      </div>
                      <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer">
                        Añadir
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
