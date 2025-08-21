'use client';
import Link from 'next/link';

export default function ServicesSection() {
  const services = [
    {
      icon: 'ri-computer-line',
      title: 'Páginas Web',
      description: 'Sitios web profesionales y responsivos diseñados para convertir visitantes en clientes.',
      image: 'https://readdy.ai/api/search-image?query=Professional%20website%20design%20mockup%20on%20computer%20screen%2C%20clean%20modern%20interface%2C%20responsive%20web%20design%2C%20business%20website%20template%2C%20elegant%20layout%20with%20white%20and%20blue%20colors%2C%20high%20quality%20web%20development%20showcase&width=400&height=300&seq=web-service-001&orientation=landscape',
      link: '/categorias/web'
    },
    {
      icon: 'ri-smartphone-line',
      title: 'Aplicaciones Web',
      description: 'Apps web interactivas y funcionales que mejoran la experiencia de tus usuarios.',
      image: 'https://readdy.ai/api/search-image?query=Modern%20web%20application%20interface%20on%20mobile%20and%20desktop%2C%20progressive%20web%20app%20design%2C%20interactive%20dashboard%2C%20clean%20UI%20elements%2C%20professional%20app%20development%2C%20blue%20and%20white%20theme&width=400&height=300&seq=app-service-002&orientation=landscape',
      link: '/categorias/app'
    },
    {
      icon: 'ri-database-2-line',
      title: 'Bases de Datos',
      description: 'Sistemas de gestión de datos eficientes y seguros para tu información empresarial.',
      image: 'https://readdy.ai/api/search-image?query=Database%20management%20system%20interface%2C%20data%20visualization%20charts%2C%20professional%20database%20dashboard%2C%20server%20architecture%20diagram%2C%20clean%20technical%20design%2C%20modern%20data%20analytics%20interface&width=400&height=300&seq=db-service-003&orientation=landscape',
      link: '/categorias/database'
    },
    {
      icon: 'ri-window-line',
      title: 'Software de Escritorio',
      description: 'Aplicaciones de escritorio personalizadas para optimizar tus procesos de trabajo.',
      image: 'https://readdy.ai/api/search-image?query=Desktop%20software%20application%20interface%2C%20professional%20business%20software%2C%20clean%20application%20window%20design%2C%20modern%20desktop%20app%20UI%2C%20productivity%20software%20screenshot&width=400&height=300&seq=desktop-service-004&orientation=landscape',
      link: '/categorias/desktop'
    },
    {
      icon: 'ri-rocket-line',
      title: 'Landing Pages',
      description: 'Páginas de aterrizaje optimizadas para maximizar tus conversiones y ventas.',
      image: 'https://readdy.ai/api/search-image?query=High%20converting%20landing%20page%20design%2C%20professional%20marketing%20website%2C%20call-to-action%20buttons%2C%20modern%20landing%20page%20layout%2C%20conversion-focused%20web%20design%2C%20business%20presentation%20page&width=400&height=300&seq=landing-service-005&orientation=landscape',
      link: '/categorias/landing'
    },
    {
      icon: 'ri-shield-check-line',
      title: 'Consultoría Digital',
      description: 'Asesoramiento experto para transformar digitalmente tu negocio de manera efectiva.',
      image: 'https://readdy.ai/api/search-image?query=Digital%20consulting%20meeting%2C%20business%20professionals%20discussing%20technology%20strategy%2C%20modern%20office%20consultation%2C%20digital%20transformation%20planning%2C%20professional%20advisory%20services&width=400&height=300&seq=consulting-service-006&orientation=landscape',
      link: '/categorias/consultoria'
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
            Nuestros Servicios
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Ofrecemos soluciones digitales completas adaptadas a las necesidades específicas de tu negocio
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
              <div className="relative overflow-hidden">
                <img 
                  src={service.image} 
                  alt={service.title}
                  className="w-full h-48 object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 left-4 w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                  <i className={`${service.icon} text-white text-xl`}></i>
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-bold mb-3 text-gray-900">{service.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">{service.description}</p>
                <Link 
                  href={service.link}
                  className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-semibold whitespace-nowrap cursor-pointer"
                >
                  <span>Ver más</span>
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-arrow-right-line"></i>
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link 
            href="/tienda"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            Ver Todos los Productos
          </Link>
        </div>
      </div>
    </section>
  );
}