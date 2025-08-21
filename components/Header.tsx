'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="w-full px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold" style={{ fontFamily: 'Pacifico, serif' }}>
            DEVBOOM
          </Link>
          
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 hover:text-blue-600 font-medium whitespace-nowrap cursor-pointer">
              Inicio
            </Link>
            <Link href="/tienda" className="text-gray-700 hover:text-blue-600 font-medium whitespace-nowrap cursor-pointer">
              Tienda
            </Link>
            <Link href="/contacto" className="text-gray-700 hover:text-blue-600 font-medium whitespace-nowrap cursor-pointer">
              Contacto
            </Link>
            <Link href="/dashboard" className="text-gray-700 hover:text-blue-600 font-medium whitespace-nowrap cursor-pointer">
              Panel Admin
            </Link>
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-64"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                <i className="ri-search-line text-gray-400 text-sm"></i>
              </div>
            </div>
            <Link href="/carrito" className="relative cursor-pointer">
              <div className="w-8 h-8 flex items-center justify-center">
                <i className="ri-shopping-cart-line text-xl text-gray-700 hover:text-blue-600"></i>
              </div>
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </Link>
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden w-8 h-8 flex items-center justify-center cursor-pointer"
          >
            <i className={`ri-${isMenuOpen ? 'close' : 'menu'}-line text-xl`}></i>
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-2">
              <Link href="/" className="py-2 text-gray-700 hover:text-blue-600 cursor-pointer">Inicio</Link>
              <Link href="/tienda" className="py-2 text-gray-700 hover:text-blue-600 cursor-pointer">Tienda</Link>
              <Link href="/contacto" className="py-2 text-gray-700 hover:text-blue-600 cursor-pointer">Contacto</Link>
              <Link href="/dashboard" className="py-2 text-gray-700 hover:text-blue-600 cursor-pointer">Panel Admin</Link>
              <Link href="/carrito" className="py-2 text-gray-700 hover:text-blue-600 cursor-pointer">Carrito (3)</Link>
            </nav>
            <div className="mt-4">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}