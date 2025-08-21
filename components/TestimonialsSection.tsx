'use client';
import { useState } from 'react';

export default function TestimonialsSection() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    {
      name: 'María González',
      company: 'Restaurante El Jardín',
      role: 'Propietaria',
      content: 'Gracias a su sistema de reservas online, hemos aumentado nuestras reservas en un 40%. El diseño es intuitivo y nuestros clientes lo adoran.',
      rating: 5,
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20business%20woman%20portrait%2C%20friendly%20restaurant%20owner%2C%20warm%20smile%2C%20professional%20headshot%2C%20business%20casual%20attire%2C%20welcoming%20appearance&width=100&height=100&seq=testimonial-001&orientation=squarish'
    },
    {
      name: 'Carlos Ruiz',
      company: 'TechStart Solutions',
      role: 'CEO',
      content: 'Su equipo desarrolló nuestra aplicación web en tiempo récord. La calidad del código y la atención al detalle superaron nuestras expectativas.',
      rating: 5,
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20male%20CEO%20portrait%2C%20tech%20entrepreneur%2C%20confident%20business%20leader%2C%20modern%20professional%20headshot%2C%20business%20suit%2C%20technology%20executive&width=100&height=100&seq=testimonial-002&orientation=squarish'
    },
    {
      name: 'Ana Martínez',
      company: 'Boutique Luna',
      role: 'Directora de Marketing',
      content: 'Nuestra tienda online ha revolucionado nuestro negocio. Las ventas se han triplicado desde que lanzamos la plataforma.',
      rating: 5,
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20marketing%20director%20woman%2C%20fashion%20industry%20executive%2C%20creative%20business%20woman%2C%20professional%20portrait%2C%20stylish%20appearance&width=100&height=100&seq=testimonial-003&orientation=squarish'
    },
    {
      name: 'Roberto Fernández',
      company: 'Inmobiliaria Prime',
      role: 'Director Comercial',
      content: 'El portal inmobiliario que desarrollaron ha mejorado significativamente nuestra presencia online. Los clientes encuentran propiedades más fácilmente.',
      rating: 5,
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20real%20estate%20director%2C%20business%20man%20in%20real%20estate%20industry%2C%20confident%20sales%20executive%2C%20professional%20business%20portrait&width=100&height=100&seq=testimonial-004&orientation=squarish'
    },
    {
      name: 'Laura Jiménez',
      company: 'Clínica Dental Sonrisa',
      role: 'Gerente',
      content: 'El sistema de gestión de citas ha optimizado completamente nuestro flujo de trabajo. Ahora podemos atender más pacientes de manera eficiente.',
      rating: 5,
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20healthcare%20manager%20woman%2C%20dental%20clinic%20administrator%2C%20medical%20professional%20portrait%2C%20friendly%20healthcare%20executive&width=100&height=100&seq=testimonial-005&orientation=squarish'
    }
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-20 bg-blue-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
            Lo que Dicen Nuestros Clientes
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Más de 500 empresas confían en nuestras soluciones digitales para hacer crecer su negocio
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                  <div key={i} className="w-6 h-6 flex items-center justify-center">
                    <i className="ri-star-fill text-yellow-400 text-xl"></i>
                  </div>
                ))}
              </div>
              
              <blockquote className="text-2xl text-gray-700 mb-8 leading-relaxed italic">
                "{testimonials[currentTestimonial].content}"
              </blockquote>
              
              <div className="flex items-center justify-center space-x-4">
                <img 
                  src={testimonials[currentTestimonial].avatar}
                  alt={testimonials[currentTestimonial].name}
                  className="w-16 h-16 rounded-full object-cover object-top"
                />
                <div className="text-left">
                  <h4 className="text-lg font-bold text-gray-900">
                    {testimonials[currentTestimonial].name}
                  </h4>
                  <p className="text-gray-600">
                    {testimonials[currentTestimonial].role}
                  </p>
                  <p className="text-blue-600 font-medium">
                    {testimonials[currentTestimonial].company}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={prevTestimonial}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white shadow-lg rounded-full flex items-center justify-center hover:bg-gray-50 cursor-pointer"
          >
            <i className="ri-arrow-left-line text-xl text-gray-600"></i>
          </button>
          <button 
            onClick={nextTestimonial}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white shadow-lg rounded-full flex items-center justify-center hover:bg-gray-50 cursor-pointer"
          >
            <i className="ri-arrow-right-line text-xl text-gray-600"></i>
          </button>

          <div className="flex justify-center mt-8 space-x-2">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentTestimonial(index)}
                className={`w-3 h-3 rounded-full cursor-pointer ${
                  currentTestimonial === index ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">500+</div>
            <p className="text-gray-600">Proyectos Completados</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">98%</div>
            <p className="text-gray-600">Satisfacción del Cliente</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">24/7</div>
            <p className="text-gray-600">Soporte Técnico</p>
          </div>
        </div>
      </div>
    </section>
  );
}