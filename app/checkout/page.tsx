'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import PayPalCheckout from '../../components/PayPalCheckout';
import { useAuth } from '../../lib/auth-context';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login, logout, isAuthenticated, loading } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loadingCart, setLoadingCart] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    // Obtener carrito desde localStorage
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      try {
        const cart = JSON.parse(storedCart);
        setCartItems(cart.items || []);
        setTotal(cart.total || 0);
      } catch (error) {
        console.error('Error parsing cart:', error);
      }
    }
    setLoadingCart(false);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const success = await login(loginEmail, loginPassword);
    if (success) {
      setShowLogin(false);
      setLoginEmail('');
      setLoginPassword('');
    } else {
      setLoginError('Credenciales incorrectas');
    }
  };

  const handleCheckoutSuccess = (orderId: number) => {
    router.push(`/checkout/success?orderId=${orderId}`);
  };

  const handleCheckoutError = (error: string) => {
    console.error('Error en checkout:', error);
    alert(`Error en el checkout: ${error}`);
  };

  if (loading || loadingCart) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Si no hay items en el carrito, redirigir
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h2>
            <p className="text-gray-600 mb-6">Agrega algunos productos antes de proceder al checkout</p>
            <button
              onClick={() => router.push('/tienda')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Ir a la Tienda
            </button>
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
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
            <div className="flex items-center justify-between">
              <nav className="flex space-x-2 text-sm text-gray-500">
                <span>Carrito</span>
                <span>→</span>
                <span className="text-blue-600 font-medium">Checkout</span>
                <span>→</span>
                <span>Confirmación</span>
              </nav>
              <a href="/carrito" className="text-blue-600 hover:text-blue-800 text-sm">
                ← Volver al carrito
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Columna izquierda - Información de Pago */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Información de Pago</h2>
              
              {!isAuthenticated ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <div className="text-center mb-6">
                    <div className="text-4xl mb-4">🔐</div>
                    <h3 className="text-lg font-medium text-yellow-800 mb-2">
                      Inicia sesión para continuar
                    </h3>
                    <button
                      onClick={() => setShowLogin(true)}
                      className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      Iniciar Sesión
                    </button>
                  </div>
                  
                  {showLogin && (
                    <div className="mt-6">
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                          </label>
                          <input
                            type="email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Contraseña
                          </label>
                          <input
                            type="password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        {loginError && (
                          <p className="text-red-600 text-sm">{loginError}</p>
                        )}
                        <button
                          type="submit"
                          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                        >
                          Iniciar Sesión
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="text-center">
                    <div className="text-4xl mb-4">✅</div>
                    <h3 className="text-lg font-medium text-green-800 mb-2">
                      Sesión iniciada como {user?.name}
                    </h3>
                    <p className="text-green-700 mb-4">
                      Ya puedes proceder con el pago
                    </p>
                    <button
                      onClick={logout}
                      className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors text-sm"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Columna derecha - Resumen del Pedido */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Resumen del Pedido</h2>
              
              <div className="space-y-4 mb-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 text-xl">💻</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-500">
                        Cantidad: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        €{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>€{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>IVA (21%):</span>
                  <span>€{(total * 0.21).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-gray-900">
                  <span>Total:</span>
                  <span>€{(total * 1.21).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* PayPal Checkout - Solo mostrar si está autenticado */}
          {isAuthenticated && (
            <div className="mt-8 bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Proceder al Pago</h2>
              <PayPalCheckout
                items={cartItems}
                total={total * 1.21} // Incluir IVA en el total para PayPal
                onSuccess={handleCheckoutSuccess}
                onError={handleCheckoutError}
                onCancel={() => router.push('/carrito')}
              />
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
