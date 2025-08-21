'use client';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">Política de Privacidad</h1>
        <div className="bg-white rounded-xl shadow-sm p-8 text-gray-700 space-y-6">
          <p>Tu privacidad es importante para nosotros. Esta política explica cómo recopilamos, usamos y protegemos tu información personal cuando utilizas nuestro sitio web.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">1. Información recopilada</h2>
          <p>Recopilamos información personal que nos proporcionas al registrarte, realizar compras o contactar con nosotros.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">2. Uso de la información</h2>
          <p>Utilizamos tu información para procesar pedidos, mejorar nuestros servicios y comunicarnos contigo.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">3. Protección de datos</h2>
          <p>Implementamos medidas de seguridad para proteger tu información personal contra accesos no autorizados.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">4. Contacto</h2>
          <p>Si tienes preguntas sobre nuestra política de privacidad, escríbenos a contacto@miempresa.com.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
} 