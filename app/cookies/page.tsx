'use client';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">Política de Cookies</h1>
        <div className="bg-white rounded-xl shadow-sm p-8 text-gray-700 space-y-6">
          <p>Este sitio utiliza cookies para mejorar tu experiencia de navegación y analizar el uso del sitio. Al continuar navegando, aceptas el uso de cookies.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">1. ¿Qué son las cookies?</h2>
          <p>Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas un sitio web.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">2. ¿Para qué usamos las cookies?</h2>
          <p>Utilizamos cookies para recordar tus preferencias, analizar el tráfico del sitio y personalizar el contenido.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">3. Gestión de cookies</h2>
          <p>Puedes configurar tu navegador para rechazar cookies o eliminarlas en cualquier momento.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">4. Contacto</h2>
          <p>Si tienes dudas sobre nuestra política de cookies, contáctanos en contacto@miempresa.com.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
} 