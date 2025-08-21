'use client';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="col-span-1">
            <h3 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Pacifico, serif' }}>
              DEVBOOM
            </h3>
            <p className="text-gray-300 mb-6">
              Creamos soluciones digitales innovadoras para impulsar tu negocio al siguiente nivel.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 flex items-center justify-center bg-blue-600 rounded-full hover:bg-blue-700 cursor-pointer">
                <i className="ri-facebook-fill text-lg"></i>
              </a>
              <a href="#" className="w-10 h-10 flex items-center justify-center bg-blue-500 rounded-full hover:bg-blue-600 cursor-pointer">
                <i className="ri-twitter-fill text-lg"></i>
              </a>
              <a href="#" className="w-10 h-10 flex items-center justify-center bg-pink-600 rounded-full hover:bg-pink-700 cursor-pointer">
                <i className="ri-instagram-fill text-lg"></i>
              </a>
              <a href="#" className="w-10 h-10 flex items-center justify-center bg-blue-700 rounded-full hover:bg-blue-800 cursor-pointer">
                <i className="ri-linkedin-fill text-lg"></i>
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Servicios</h4>
            <ul className="space-y-2">
              <li><Link href="/tienda?categoria=web" className="text-gray-300 hover:text-white cursor-pointer">Páginas Web</Link></li>
              <li><Link href="/tienda?categoria=app" className="text-gray-300 hover:text-white cursor-pointer">Aplicaciones Web</Link></li>
              <li><Link href="/tienda?categoria=database" className="text-gray-300 hover:text-white cursor-pointer">Bases de Datos</Link></li>
              <li><Link href="/tienda?categoria=desktop" className="text-gray-300 hover:text-white cursor-pointer">Software Escritorio</Link></li>
              <li><Link href="/tienda?categoria=landing" className="text-gray-300 hover:text-white cursor-pointer">Landing Pages</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Empresa</h4>
            <ul className="space-y-2">
              <li><Link href="/contacto" className="text-gray-300 hover:text-white cursor-pointer">Contacto</Link></li>
              <li> <Link href="/terminos" className="text-gray-300 hover:text-white cursor-pointer">
                Términos y Condiciones
              </Link></li>
              <li><Link href="/privacidad" className="text-gray-300 hover:text-white cursor-pointer">
                Política de Privacidad
              </Link></li>
              <li><Link href="/cookies" className="text-gray-300 hover:text-white cursor-pointer">
                Política de Cookies
              </Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Contacto</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-mail-line text-lg"></i>
                </div>
                <span className="text-gray-300">contacto@miempresa.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-phone-line text-lg"></i>
                </div>
                <span className="text-gray-300">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-map-pin-line text-lg"></i>
                </div>
                <span className="text-gray-300">Madrid, España</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 Logo. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}