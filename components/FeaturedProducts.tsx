'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function FeaturedProducts() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const products = [
    {
      id: 1,
      title: 'Sistema de Gestión Empresarial',
      category: 'Aplicación Web',
      price: '€2,499',
      image: 'https://readdy.ai/api/search-image?query=Professional%20business%20management%20system%20interface%2C%20modern%20dashboard%20with%20charts%20and%20analytics%2C%20clean%20enterprise%20software%20design%2C%20business%20application%20screenshot%2C%20corporate%20management%20tools&width=500&height=400&seq=product-001&orientation=landscape',
      description: 'Plataforma completa para gestionar todos los aspectos de tu empresa desde un solo lugar.',
      features: ['Dashboard analítico', 'Gestión de inventario', 'CRM integrado', 'Reportes avanzados']
    },
    {
      id: 2,
      title: 'Tienda Online Premium',
      category: 'E-commerce',
      price: '€1,899',
      image: 'https://readdy.ai/api/search-image?query=Premium%20e-commerce%20website%20design%2C%20modern%20online%20store%20interface%2C%20product%20catalog%20layout%2C%20shopping%20cart%20system%2C%20professional%20retail%20website%20design%2C%20clean%20and%20elegant&width=500&height=400&seq=product-002&orientation=landscape',
      description: 'Tienda online profesional con todas las funcionalidades para vender tus productos.',
      features: ['Carrito de compras', 'Pagos seguros', 'Gestión de productos', 'Panel de administración']
    },
    {
      id: 3,
      title: 'App de Reservas y Citas',
      category: 'Aplicación Web',
      price: '€1,699',
      image: 'https://readdy.ai/api/search-image?query=Appointment%20booking%20app%20interface%2C%20calendar%20scheduling%20system%2C%20professional%20booking%20application%2C%20clean%20mobile-first%20design%2C%20reservation%20management%20system&width=500&height=400&seq=product-003&orientation=landscape',
      description: 'Sistema completo de reservas y gestión de citas para tu negocio de servicios.',
      features: ['Calendario interactivo', 'Notificaciones automáticas', 'Gestión de clientes', 'Reportes de ocupación']
    },
    {
      id: 4,
      title: 'Portal Inmobiliario',
      category: 'Página Web',
      price: '€2,199',
      image: 'https://readdy.ai/api/search-image?query=Real%20estate%20website%20design%2C%20property%20listing%20portal%2C%20modern%20real%20estate%20platform%2C%20professional%20property%20showcase%2C%20clean%20real%20estate%20web%20interface&width=500&height=400&seq=product-004&orientation=landscape',
      description: 'Plataforma profesional para la gestión y promoción de propiedades inmobiliarias.',
      features: ['Listado de propiedades', 'Búsqueda avanzada', 'Galería de imágenes', 'Contacto directo']
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % products.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + products.length) % products.length);
  };

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
            Productos Destacados
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Descubre nuestras soluciones más populares, diseñadas para impulsar el crecimiento de tu negocio
          </p>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {products.map((product) => (
                <div key={product.id} className="w-full flex-shrink-0">
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-8 lg:p-12">
                    <div className="grid lg:grid-cols-2 gap-8 items-center">
                      <div>
                        <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
                          {product.category}
                        </span>
                        <h3 className="text-3xl font-bold text-gray-900 mb-4">
                          {product.title}
                        </h3>
                        <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                          {product.description}
                        </p>
                        <ul className="space-y-2 mb-8">
                          {product.features.map((feature, index) => (
                            <li key={index} className="flex items-center space-x-3">
                              <div className="w-5 h-5 flex items-center justify-center bg-green-100 rounded-full">
                                <i className="ri-check-line text-green-600 text-sm"></i>
                              </div>
                              <span className="text-gray-700">{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex items-center space-x-4">
                          <span className="text-3xl font-bold text-blue-600">{product.price}</span>
                          <Link 
                            href={`/producto/${product.id}`}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-semibold whitespace-nowrap cursor-pointer transition-colors"
                          >
                            Ver Detalles
                          </Link>
                        </div>
                      </div>
                      <div className="lg:order-last">
                        <img 
                          src={product.image} 
                          alt={product.title}
                          className="w-full rounded-xl shadow-lg object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white shadow-lg rounded-full flex items-center justify-center hover:bg-gray-50 cursor-pointer"
          >
            <i className="ri-arrow-left-line text-xl text-gray-600"></i>
          </button>
          <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white shadow-lg rounded-full flex items-center justify-center hover:bg-gray-50 cursor-pointer"
          >
            <i className="ri-arrow-right-line text-xl text-gray-600"></i>
          </button>

          <div className="flex justify-center mt-8 space-x-2">
            {products.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full cursor-pointer ${
                  currentSlide === index ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}