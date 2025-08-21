
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';

export default function ProductDetail({ productId }: { productId: string }) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'descripcion' | 'caracteristicas' | 'especificaciones'>('descripcion');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?id=${productId}`)
      .then(res => res.json())
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [productId]);

  const handleAddToCart = () => {
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-12">
          <p className="text-gray-600">Cargando producto...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-12">
          <p className="text-red-600">Producto no encontrado</p>
        </div>
        <Footer />
      </div>
    );
  }

  const images: string[] = product.images?.length ? product.images : [product.imageUrl || 'https://via.placeholder.com/800x600'];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {showSuccessMessage && (
        <div className="fixed top-20 right-6 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2">
          <i className="ri-check-line"></i>
          <span>Producto añadido al carrito</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-8">
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <Link href="/" className="hover:text-blue-600 cursor-pointer">Inicio</Link>
          <i className="ri-arrow-right-s-line"></i>
          <Link href="/tienda" className="hover:text-blue-600 cursor-pointer">Tienda</Link>
          <i className="ri-arrow-right-s-line"></i>
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div>
            <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
              <img 
                src={images[selectedImage]} 
                alt={product.name}
                className="w-full h-96 object-cover object-top rounded-xl"
              />
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {images.map((image: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative rounded-lg overflow-hidden cursor-pointer ${
                    selectedImage === index ? 'ring-2 ring-blue-600' : ''
                  }`}
                >
                  <img 
                    src={image} 
                    alt={`Vista ${index + 1}`}
                    className="w-full h-20 object-cover object-top"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
              {product.category?.name || 'Sin categoría'}
            </span>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>
            
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <i 
                    key={i} 
                    className={`ri-star-${i < Math.floor(product.rating || 0) ? 'fill' : 'line'} text-sm ${
                      i < Math.floor(product.rating || 0) ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  ></i>
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {(product.rating || 0).toFixed(1)} ({product.reviewsCount ?? product.reviews?.length ?? 0} reseñas)
              </span>
            </div>
            
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-4xl font-bold text-blue-600">€{product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xl text-gray-400 line-through">€{product.originalPrice}</span>
                </>
              )}
            </div>
            
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              {product.description}
            </p>
            
            <div className="space-y-6 mb-8">
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Cantidad:</label>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center cursor-pointer"
                  >
                    <i className="ri-subtract-line text-sm"></i>
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center cursor-pointer"
                  >
                    <i className="ri-add-line text-sm"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="space-y-4 mb-8">
              <button 
                onClick={handleAddToCart}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold text-lg whitespace-nowrap cursor-pointer transition-colors flex items-center justify-center space-x-2"
              >
                <i className="ri-shopping-cart-line"></i>
                <span>Añadir al Carrito</span>
              </button>
              
              <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl font-semibold text-lg whitespace-nowrap cursor-pointer transition-colors flex items-center justify-center space-x-2">
                <i className="ri-flashlight-line"></i>
                <span>Comprar Ahora</span>
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-4 p-6 bg-blue-50 rounded-xl">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <i className="ri-download-line text-blue-600"></i>
                </div>
                <p className="text-sm font-medium text-gray-700">Descarga Inmediata</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <i className="ri-customer-service-line text-blue-600"></i>
                </div>
                <p className="text-sm font-medium text-gray-700">Soporte 24/7</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <i className="ri-refresh-line text-blue-600"></i>
                </div>
                <p className="text-sm font-medium text-gray-700">Actualizaciones Gratis</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm mb-16">
          <div className="border-b border-gray-200">
            <div className="flex space-x-8 px-8">
              {[
                { id: 'descripcion', label: 'Descripción', icon: 'ri-file-text-line' },
                { id: 'caracteristicas', label: 'Características', icon: 'ri-list-check-line' },
                { id: 'especificaciones', label: 'Especificaciones', icon: 'ri-settings-line' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <i className={tab.icon}></i>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-8">
            {activeTab === 'descripcion' && (
              <div className="prose max-w-none">
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  {product.description}
                </p>
              </div>
            )}
            
            {activeTab === 'caracteristicas' && (
              <div className="text-sm text-gray-600">Información no disponible</div>
            )}
            
            {activeTab === 'especificaciones' && (
              <div className="text-sm text-gray-600">Información no disponible</div>
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
