'use client';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export default function TerminosPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">Términos y Condiciones</h1>
        <div className="bg-white rounded-xl shadow-sm p-8 text-gray-700 space-y-6">
          <p>Bienvenido a nuestra tienda digital. Al utilizar este sitio, aceptas los siguientes términos y condiciones. Por favor, léelos detenidamente antes de realizar cualquier compra o utilizar nuestros servicios.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">1. Uso del sitio</h2>
          <p>El uso de este sitio web implica la aceptación de estos términos. Nos reservamos el derecho de modificar estos términos en cualquier momento.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">2. Propiedad intelectual</h2>
          <p>Todo el contenido de este sitio, incluyendo textos, imágenes y logotipos, es propiedad de la empresa y está protegido por derechos de autor.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">3. Compras y pagos</h2>
          <p>Las compras realizadas a través de este sitio están sujetas a disponibilidad y verificación de pago. Nos reservamos el derecho de cancelar pedidos en caso de error o fraude.</p>
          <h2 className="text-2xl font-semibold mt-6 mb-2">4. Contacto</h2>
          <p>Si tienes dudas sobre estos términos, puedes contactarnos en contacto@miempresa.com.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
} 