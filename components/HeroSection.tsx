'use client';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section 
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://readdy.ai/api/search-image?query=Modern%20digital%20workspace%20with%20clean%20minimalist%20design%2C%20high-tech%20office%20environment%2C%20soft%20blue%20and%20white%20color%20scheme%2C%20professional%20technology%20background%2C%20elegant%20geometric%20patterns%2C%20subtle%20lighting%20effects%2C%20contemporary%20business%20atmosphere%2C%20clean%20and%20sophisticated%20aesthetic&width=1920&height=1080&seq=hero-bg-001&orientation=landscape')`
      }}
    >
      <div className="w-full max-w-7xl mx-auto px-6">
        <div className="text-center text-white">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Soluciones Digitales
            <span className="block text-blue-400">Innovadoras</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-gray-200">
            Transformamos tus ideas en realidad digital. Creamos páginas web, aplicaciones, bases de datos y software que impulsan tu negocio.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/tienda" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap cursor-pointer transition-colors">
              Ver Productos
            </Link>
            <Link href="/contacto" className="border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap cursor-pointer transition-colors">
              Contactar Ahora
            </Link>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-6 flex items-center justify-center">
          <i className="ri-arrow-down-line text-white text-2xl"></i>
        </div>
      </div>
    </section>
  );
}