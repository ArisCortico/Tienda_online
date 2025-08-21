'use client';
import Link from 'next/link';

export default function CTASection() {
  return (
    <section 
      className="py-20 bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `linear-gradient(rgba(37, 99, 235, 0.9), rgba(67, 56, 202, 0.9)), url('https://readdy.ai/api/search-image?query=Modern%20business%20team%20collaboration%2C%20digital%20transformation%20concept%2C%20professional%20office%20environment%2C%20technology%20integration%2C%20teamwork%20and%20innovation%2C%20clean%20corporate%20background&width=1920&height=600&seq=cta-bg-001&orientation=landscape')`
      }}
    >
      <div className="max-w-7xl mx-auto px-6 text-center text-white relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold mb-6">
          ¿Listo para Transformar tu Negocio?
        </h2>
        <p className="text-xl mb-8 max-w-3xl mx-auto text-blue-100">
          Únete a más de 500 empresas que ya han revolucionado su presencia digital con nuestras soluciones innovadoras
        </p>
        
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-rocket-line text-2xl"></i>
            </div>
            <h3 className="text-xl font-bold mb-2">Desarrollo Rápido</h3>
            <p className="text-blue-100">Entregamos tu proyecto en tiempo récord sin comprometer la calidad</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-shield-check-line text-2xl"></i>
            </div>
            <h3 className="text-xl font-bold mb-2">Garantía Total</h3>
            <p className="text-blue-100">Soporte técnico 24/7 y garantía de satisfacción en todos nuestros proyectos</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-award-line text-2xl"></i>
            </div>
            <h3 className="text-xl font-bold mb-2">Calidad Premium</h3>
            <p className="text-blue-100">Utilizamos las últimas tecnologías y mejores prácticas del mercado</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            href="/contacto"
            className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            Solicitar Consulta Gratuita
          </Link>
          <Link 
            href="/tienda"
            className="border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            Ver Catálogo Completo
          </Link>
        </div>

        <div className="mt-12 flex items-center justify-center space-x-8 text-sm text-blue-100">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-check-line"></i>
            </div>
            <span>Consulta gratuita</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-check-line"></i>
            </div>
            <span>Sin compromiso</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-check-line"></i>
            </div>
            <span>Respuesta en 24h</span>
          </div>
        </div>
      </div>
    </section>
  );
}