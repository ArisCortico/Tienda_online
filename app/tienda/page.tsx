'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export default function TiendaPage() {
  const searchParams = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    'Todos',
    'Páginas Web',
    'Aplicaciones Web',
    'E-commerce',
    'Bases de Datos',
    'Software Escritorio',
    'Landing Pages',
    'Consultoría'
  ];

  // Mapeo de slug a nombre de categoría
  const categoryMap: Record<string, string> = {
    web: 'Páginas Web',
    app: 'Aplicaciones Web',
    ecommerce: 'E-commerce',
    database: 'Bases de Datos',
    desktop: 'Software Escritorio',
    landing: 'Landing Pages',
    consultoria: 'Consultoría',
  };

  useEffect(() => {
    const cat = searchParams.get('categoria');
    if (cat && categoryMap[cat.toLowerCase()]) {
      setSelectedCategory(categoryMap[cat.toLowerCase()]);
    } else {
      setSelectedCategory('Todos');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'Todos' || product.category?.name === selectedCategory;
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Nuestra Tienda Digital
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Explora nuestra amplia gama de soluciones digitales diseñadas para impulsar tu negocio
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            
            <div className="relative w-full lg:w-96">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                <i className="ri-search-line text-gray-400 text-sm"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-600">
            Mostrando {filteredProducts.length} productos
            {selectedCategory !== 'Todos' && ` en ${selectedCategory}`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-16">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando productos...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-search-line text-gray-400 text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No se encontraron productos</h3>
              <p className="text-gray-600">Intenta con otros términos de búsqueda o selecciona una categoría diferente.</p>
            </div>
          ) : (
            filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow border border-gray-100">
              <div className="relative">
                <img 
                    src={product.imageUrl || 'https://via.placeholder.com/400x300'} 
                    alt={product.name}
                  className="w-full h-48 object-cover object-top rounded-t-xl"
                />
                <span className="absolute top-3 left-3 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                    {product.category?.name}
                </span>
                {product.originalPrice && (
                  <span className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    Oferta
                  </span>
                )}
              </div>
              
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                    {product.name}
                </h3>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {product.description}
                </p>
                
                <div className="flex items-center mb-4">
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <i 
                        key={i} 
                          className={`ri-star-${i < Math.floor(product.rating || 0) ? 'fill' : 'line'} text-xs ${
                            i < Math.floor(product.rating || 0) ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                      ></i>
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 ml-2">
                      {product.rating || 0} ({product.reviews?.length || 0} reseñas)
                  </span>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-blue-600">€{product.price}</span>
                    {product.originalPrice && (
                        <span className="text-sm text-gray-400 line-through">€{product.originalPrice}</span>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Link 
                    href={`/producto/${product.id}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 px-4 rounded-lg font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Ver Detalles
                  </Link>
                  <button className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center cursor-pointer transition-colors">
                    <i className="ri-shopping-cart-line text-gray-600"></i>
                  </button>
                </div>
              </div>
            </div>
            ))
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
}