
'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export default function ContactoPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    empresa: '',
    servicio: '',
    presupuesto: '',
    mensaje: '',
    urgencia: 'normal'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validar campos requeridos
    if (!formData.nombre || !formData.email || !formData.mensaje) {
      setSubmitStatus('Por favor completa todos los campos obligatorios.');
      setIsSubmitting(false);
      return;
    }

    // Validar longitud del mensaje
    if (formData.mensaje.length > 500) {
      setSubmitStatus('El mensaje no puede exceder los 500 caracteres.');
      setIsSubmitting(false);
      return;
    }

    try {
      // Simular envío del formulario
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSubmitStatus('¡Mensaje enviado correctamente! Te contactaremos pronto.');
      setFormData({
        nombre: '',
        email: '',
        telefono: '',
        empresa: '',
        servicio: '',
        presupuesto: '',
        mensaje: '',
        urgencia: 'normal'
      });
    } catch (error) {
      setSubmitStatus('Error al enviar el mensaje. Por favor intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section 
        className="relative py-20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(37, 99, 235, 0.8), rgba(67, 56, 202, 0.8)), url('https://readdy.ai/api/search-image?query=Professional%20business%20communication%20concept%2C%20modern%20office%20contact%20center%2C%20customer%20service%20representatives%2C%20clean%20corporate%20environment%2C%20technology%20and%20communication%2C%20blue%20and%20white%20color%20scheme&width=1920&height=600&seq=contact-hero-001&orientation=landscape')`
        }}
      >
        <div className="max-w-7xl mx-auto px-6 text-center text-white">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Contacta con Nosotros
          </h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto text-blue-100">
            Estamos aquí para hacer realidad tu proyecto digital. Cuéntanos tu idea y te ayudaremos a transformarla.
          </p>
        </div>
      </section>

      {/* Contact Form and Info */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            
            {/* Contact Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-3xl font-bold mb-6 text-gray-900">
                Solicita tu Cotización
              </h2>
              <p className="text-gray-600 mb-8">
                Completa el formulario y te contactaremos en menos de 24 horas con una propuesta personalizada.
              </p>

              <form id="contact-form" onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Tu nombre completo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="tu@email.com"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="+34 123 456 789"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Empresa
                    </label>
                    <input
                      type="text"
                      name="empresa"
                      value={formData.empresa}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Nombre de tu empresa"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Servicio de Interés
                    </label>
                    <select
                      name="servicio"
                      value={formData.servicio}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm pr-8"
                    >
                      <option value="">Selecciona un servicio</option>
                      <option value="web">Página Web</option>
                      <option value="app">Aplicación Web</option>
                      <option value="database">Base de Datos</option>
                      <option value="desktop">Software de Escritorio</option>
                      <option value="landing">Landing Page</option>
                      <option value="consultoria">Consultoría Digital</option>
                      <option value="otro">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Presupuesto Estimado
                    </label>
                    <select
                      name="presupuesto"
                      value={formData.presupuesto}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm pr-8"
                    >
                      <option value="">Selecciona un rango</option>
                      <option value="1000-3000">€1,000 - €3,000</option>
                      <option value="3000-5000">€3,000 - €5,000</option>
                      <option value="5000-10000">€5,000 - €10,000</option>
                      <option value="10000+">€10,000+</option>
                      <option value="consultar">A consultar</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Urgencia del Proyecto
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="urgencia"
                        value="baja"
                        checked={formData.urgencia === 'baja'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span className="text-sm">Baja (3+ meses)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="urgencia"
                        value="normal"
                        checked={formData.urgencia === 'normal'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span className="text-sm">Normal (1-3 meses)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="urgencia"
                        value="alta"
                        checked={formData.urgencia === 'alta'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span className="text-sm">Alta (menos de 1 mes)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Describe tu Proyecto *
                  </label>
                  <textarea
                    name="mensaje"
                    value={formData.mensaje}
                    onChange={handleInputChange}
                    required
                    maxLength={500}
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                    placeholder="Cuéntanos los detalles de tu proyecto, objetivos, funcionalidades específicas..."
                  />
                  <div className="text-right mt-1">
                    <span className={`text-xs ${formData.mensaje.length > 450 ? 'text-red-500' : 'text-gray-500'}`}>
                      {formData.mensaje.length}/500 caracteres
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-4 rounded-lg text-lg font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar Solicitud'}
                </button>

                {submitStatus && (
                  <div className={`p-4 rounded-lg text-center ${
                    submitStatus.includes('correctamente') 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {submitStatus}
                  </div>
                )}
              </form>
            </div>

            {/* Contact Information */}
            <div className="space-y-8">
              {/* Contact Details */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-2xl font-bold mb-6 text-gray-900">
                  Información de Contacto
                </h3>
                
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="ri-mail-line text-blue-600 text-xl"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Email</h4>
                      <p className="text-gray-600">contacto@miempresa.com</p>
                      <p className="text-gray-600">ventas@miempresa.com</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="ri-phone-line text-blue-600 text-xl"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Teléfono</h4>
                      <p className="text-gray-600">+34 91 123 4567</p>
                      <p className="text-gray-600">+34 600 123 456</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FAQ Quick */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-2xl font-bold mb-6 text-gray-900">
                  Preguntas Frecuentes
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      ¿Cuánto tiempo tarda un proyecto?
                    </h4>
                    <p className="text-gray-600 text-sm">
                      Depende de la complejidad, pero generalmente entre 2-8 semanas.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      ¿Ofrecen soporte post-entrega?
                    </h4>
                    <p className="text-gray-600 text-sm">
                      Sí, incluimos 6 meses de soporte técnico gratuito.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      ¿Trabajan con todas las tecnologías?
                    </h4>
                    <p className="text-gray-600 text-sm">
                      Especializados en tecnologías modernas y escalables.
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-2xl font-bold mb-6 text-gray-900">
                  Síguenos
                </h3>
                
                <div className="flex space-x-4">
                  <a href="#" className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 cursor-pointer">
                    <i className="ri-facebook-fill text-white text-xl"></i>
                  </a>
                  <a href="#" className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 cursor-pointer">
                    <i className="ri-twitter-fill text-white text-xl"></i>
                  </a>
                  <a href="#" className="w-12 h-12 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 cursor-pointer">
                    <i className="ri-instagram-fill text-white text-xl"></i>
                  </a>
                  <a href="#" className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 cursor-pointer">
                    <i className="ri-linkedin-fill text-white text-xl"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-gray-900">
              Nuestra Ubicación
            </h2>
            <p className="text-gray-600">
              Visítanos en nuestras oficinas en el corazón de Madrid
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3037.4849891799163!2d-3.7067795!3d40.4200761!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd42287906c0a7cd%3A0xf05f8f3b2e5c1c5e!2sGran%20V%C3%ADa%2C%20Madrid%2C%20Spain!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
