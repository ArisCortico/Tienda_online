'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import DashboardStats from './DashboardStats';
import ProductManagement from './ProductManagement';
import CategoryManagement from './CategoryManagement';
import UserManagement from './UserManagement';
import OrderManagement from './OrderManagement';
import ReviewManagement from './ReviewManagement';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Resumen', icon: 'ri-dashboard-line' },
    { id: 'products', label: 'Productos', icon: 'ri-shopping-bag-line' },
    { id: 'categories', label: 'Categorías', icon: 'ri-folder-line' },
    { id: 'orders', label: 'Pedidos', icon: 'ri-shopping-cart-line' },
    { id: 'users', label: 'Usuarios', icon: 'ri-user-line' },
    { id: 'reviews', label: 'Reseñas', icon: 'ri-star-line' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardStats onTabChange={setActiveTab} />;
      case 'products':
        return <ProductManagement />;
      case 'categories':
        return <CategoryManagement />;
      case 'orders':
        return <OrderManagement />;
      case 'users':
        return <UserManagement />;
      case 'reviews':
        return <ReviewManagement />;
      default:
        return <DashboardStats onTabChange={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Panel de Administración</h1>
              <p className="text-blue-100">Gestiona tu tienda digital desde aquí</p>
            </div>
            <div className="text-right text-white">
              <p className="text-sm opacity-80">Última actualización</p>
              <p className="font-semibold" suppressHydrationWarning={true}>
                {new Date().toLocaleDateString('es-ES', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Navegación</h3>
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className={`${tab.icon} text-lg`}></i>
                    </div>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}