'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

type MonthlyRevenueItem = { month: string; ingresos: number; pedidos: number; usuarios: number };
type OrdersByStatusItem = { name: string; value: number; color: string };
type SalesByCategoryItem = { name: string; value: number; color: string };
type DailyOrdersItem = { day: string; pedidos: number; ingresos: number };

type Product = {
  id: string | number;
  name: string;
  imageUrl?: string;
  category?: { name?: string };
  totalSold?: number;
  sales?: number;
  price?: number;
};

type Order = {
  id: string | number;
  user?: { name?: string };
  total?: number;
  createdAt?: string;
  status?: 'completed' | 'processing' | 'pending' | 'cancelled' | string;
};

type Stats = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: Order[];
  topProducts: Product[];
  monthlyRevenue: MonthlyRevenueItem[];
  ordersByStatus: OrdersByStatusItem[];
  salesByCategory: SalesByCategoryItem[];
  dailyOrders: DailyOrdersItem[];
};

export default function DashboardStats() {
  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    recentOrders: [],
    topProducts: [],
    monthlyRevenue: [],
    ordersByStatus: [],
    salesByCategory: [],
    dailyOrders: []
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'orders' | 'products'>('overview');

  // Colores para los gráficos
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
  const RADIAN = Math.PI / 180;

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      // Usar el nuevo endpoint de estadísticas del dashboard
      const response = await fetch('/api/dashboard/stats');
      if (!response.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      const data = await response.json();

      // Generar datos para gráficos
      const monthlyRevenue = generateMonthlyRevenue((data.recentOrders as Order[]) || []);
      const ordersByStatus = generateOrdersByStatus((data.recentOrders as Order[]) || []);
      const salesByCategory = generateSalesByCategory((data.topProducts as Product[]) || []);
      const dailyOrders = generateDailyOrders((data.recentOrders as Order[]) || []);

      setStats({
        totalRevenue: (data.totalRevenue as number) || 0,
        totalOrders: (data.totalOrders as number) || 0,
        totalProducts: (data.totalProducts as number) || 0,
        totalUsers: (data.totalUsers as number) || 0,
        recentOrders: Array.isArray(data.recentOrders) ? (data.recentOrders as Order[]) : [],
        topProducts: Array.isArray(data.topProducts) ? (data.topProducts as Product[]) : [],
        monthlyRevenue,
        ordersByStatus,
        salesByCategory,
        dailyOrders
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Error al cargar las estadísticas');

      // Fallback: obtener datos individuales si el endpoint de stats falla
      try {
        const [productsResponse, ordersResponse, usersResponse] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/orders'),
          fetch('/api/users')
        ]);

        const productsJson = await productsResponse.json();
        const ordersJson = await ordersResponse.json();
        const usersJson = await usersResponse.json();

        // Verificar que los datos son arrays
        const ordersArray: Order[] = Array.isArray(ordersJson) ? ordersJson : [];
        const productsArray: Product[] = Array.isArray(productsJson) ? productsJson : [];
        const usersArray: unknown[] = Array.isArray(usersJson) ? usersJson : [];

        const totalRevenue = ordersArray.reduce((sum: number, order: Order) => sum + (order.total ?? 0), 0);
        const totalOrders = ordersArray.length;
        const totalProducts = productsArray.length;
        const totalUsers = usersArray.length;

        // Pedidos recientes (últimos 5)
        const recentOrders = ordersArray.slice(0, 5);

        // Productos más vendidos
        const productSales: Product[] = productsArray
          .map((product: Product & { orderItems?: unknown[] }) => ({
            ...product,
            sales: product?.sales ?? (Array.isArray(product.orderItems) ? product.orderItems.length : 0)
          }))
          .sort((a, b) => (b.sales ?? 0) - (a.sales ?? 0))
          .slice(0, 5);

        // Generar datos para gráficos con fallback
        const monthlyRevenue = generateMonthlyRevenue(recentOrders);
        const ordersByStatus = generateOrdersByStatus(ordersArray);
        const salesByCategory = generateSalesByCategory(productSales);
        const dailyOrders = generateDailyOrders(recentOrders);

        setStats({
          totalRevenue,
          totalOrders,
          totalProducts,
          totalUsers,
          recentOrders,
          topProducts: productSales,
          monthlyRevenue,
          ordersByStatus,
          salesByCategory,
          dailyOrders
        });
      } catch (fallbackError) {
        console.error('Error en fallback:', fallbackError);
        setError('No se pudieron cargar las estadísticas');
      }
    } finally {
      setLoading(false);
    }
  };

  // ===== Funciones para generar datos de gráficos =====
  const generateMonthlyRevenue = (orders: Order[]): MonthlyRevenueItem[] => {
    const monthsShort = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const currentMonth = new Date().getMonth();

    // Base con 12 meses
    const base: MonthlyRevenueItem[] = monthsShort.map((m) => ({
      month: m,
      ingresos: 0,
      pedidos: 0,
      usuarios: 0
    }));

    // Si hay órdenes reales, acumular por mes
    if (orders.length > 0) {
      orders.forEach((o) => {
        if (!o.createdAt) return;
        const idx = new Date(o.createdAt).getMonth();
        base[idx].ingresos += o.total ?? 0;
        base[idx].pedidos += 1;
        base[idx].usuarios += 1; // ajusta si tienes un dato real de usuarios
      });
      return base;
    }

    // Si no hay datos, generar simulación para meses hasta el actual
    return base.map((row, index) => {
      const isCurrentOrPast = index <= currentMonth;
      const baseRevenue = Math.random() * 5000 + 2000;
      return {
        ...row,
        ingresos: isCurrentOrPast ? Math.round(baseRevenue) : 0,
        pedidos: isCurrentOrPast ? Math.round(baseRevenue / 100) : 0,
        usuarios: isCurrentOrPast ? Math.round(baseRevenue / 200) : 0
      };
    });
  };

  const generateOrdersByStatus = (orders: Order[]): OrdersByStatusItem[] => {
    const statusData: Record<'completed' | 'processing' | 'pending' | 'cancelled', number> = {
      completed: 0,
      processing: 0,
      pending: 0,
      cancelled: 0
    };

    orders.forEach((order) => {
      const s = order.status as keyof typeof statusData;
      if (s && statusData[s] !== undefined) {
        statusData[s] += 1;
      }
    });

    // Si no hay datos reales, generar datos de ejemplo
    if (orders.length === 0) {
      statusData.completed = 15;
      statusData.processing = 8;
      statusData.pending = 5;
      statusData.cancelled = 2;
    }

    return [
      { name: 'Completados', value: statusData.completed, color: '#10B981' },
      { name: 'Procesando', value: statusData.processing, color: '#3B82F6' },
      { name: 'Pendientes', value: statusData.pending, color: '#F59E0B' },
      { name: 'Cancelados', value: statusData.cancelled, color: '#EF4444' }
    ];
  };

  const generateSalesByCategory = (products: Product[]): SalesByCategoryItem[] => {
    const categoryData: Record<string, number> = {};

    products.forEach((product) => {
      const categoryName = product.category?.name || 'Sin categoría';
      if (!categoryData[categoryName]) {
        categoryData[categoryName] = 0;
      }
      categoryData[categoryName] += product.totalSold ?? product.sales ?? 1;
    });

    // Si no hay datos, generar ejemplo
    if (Object.keys(categoryData).length === 0) {
      categoryData['Páginas Web'] = 12;
      categoryData['Aplicaciones'] = 8;
      categoryData['E-commerce'] = 15;
    }

    return Object.entries(categoryData).map(([name, value], index) => ({
      name,
      value, // value es number por el Record<string, number>
      color: COLORS[index % COLORS.length]
    }));
  };

  const generateDailyOrders = (_orders: Order[]): DailyOrdersItem[] => {
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

    // Si quieres basarte en datos reales, puedes agrupar por día aquí.
    return days.map((day) => ({
      day,
      pedidos: Math.round(Math.random() * 20 + 5),
      ingresos: Math.round(Math.random() * 2000 + 500)
    }));
  };

  // Función personalizada para etiquetas del pie chart
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent
  }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize="12"
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center">
            <i className="ri-error-warning-line text-red-600 text-xl mr-3"></i>
            <div>
              <h3 className="text-red-800 font-medium">Error al cargar estadísticas</h3>
              <p className="text-red-600 text-sm mt-1">{error}</p>
              <button
                onClick={fetchStats}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pestañas de navegación */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-wrap border-b border-gray-200">
          {[
            { key: 'overview', label: 'Vista General', icon: 'ri-dashboard-line' },
            { key: 'sales', label: 'Ventas', icon: 'ri-line-chart-line' },
            { key: 'orders', label: 'Pedidos', icon: 'ri-shopping-cart-line' },
            { key: 'products', label: 'Productos', icon: 'ri-box-line' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'overview' | 'sales' | 'orders' | 'products')}
              className={`flex items-center space-x-2 px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === tab.key
                  ? 'border-blue-500 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
            >
              <i className={`${tab.icon} text-lg`}></i>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Ingresos Totales</h3>
          <p className="text-2xl font-bold text-gray-900">€{stats.totalRevenue.toLocaleString()}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <i className="ri-shopping-cart-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total Pedidos</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <i className="ri-box-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Productos</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <i className="ri-user-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Usuarios</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
        </div>
      </div>

      {/* Contenido dinámico según la pestaña activa */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Gráfico de ingresos mensuales */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-line-chart-line mr-2 text-blue-600"></i>
                Ingresos Mensuales
              </h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => `€${value}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value: number) => [`€${value}`, 'Ingresos']}
                  />
                  <Area type="monotone" dataKey="ingresos" stroke="#3B82F6" fill="url(#colorRevenue)" strokeWidth={3} />
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico circular de pedidos por estado */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-pie-chart-line mr-2 text-green-600"></i>
                Pedidos por Estado
              </h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.ordersByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    animationDuration={1000}
                  >
                    {stats.ordersByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend
                    wrapperStyle={{
                      paddingTop: '20px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sales' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Gráfico de barras de ventas por categoría */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-bar-chart-line mr-2 text-purple-600"></i>
                Ventas por Categoría
              </h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.salesByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar dataKey="value" fill="#8B5CF6" radius={[4, 4, 0, 0]} animationDuration={1000} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico de líneas de ventas diarias */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-line-chart-line mr-2 text-orange-600"></i>
                Rendimiento Semanal
              </h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.dailyOrders}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="pedidos"
                    stroke="#F59E0B"
                    strokeWidth={3}
                    dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                    name="Pedidos"
                  />
                  <Line
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                    name="Ingresos (€)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pedidos recientes */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Pedidos Recientes</h3>
              <button className="text-blue-600 hover:text-blue-800 font-medium text-sm cursor-pointer whitespace-nowrap">
                Ver todos
              </button>
            </div>

            <div className="space-y-4">
              {stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <i className="ri-shopping-bag-line text-blue-600"></i>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">#{order.id}</p>
                        <p className="text-sm text-gray-500">
                          {order.user?.name || 'Usuario'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">€{order.total ?? 0}</p>
                      <p className="text-sm text-gray-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <i className="ri-inbox-line text-4xl mb-2"></i>
                  <p>No hay pedidos recientes</p>
                </div>
              )}
            </div>
          </div>

          {/* Productos más vendidos */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Productos Más Vendidos</h3>
              <button className="text-blue-600 hover:text-blue-800 font-medium text-sm cursor-pointer whitespace-nowrap">
                Ver todos
              </button>
            </div>

            <div className="space-y-4">
              {stats.topProducts.length > 0 ? (
                stats.topProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <Image
                        src={product.imageUrl || 'https://via.placeholder.com/40x40'}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-500">
                          {product.category?.name || 'Sin categoría'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {product.totalSold ?? product.sales ?? 0} ventas
                      </p>
                      <p className="text-sm text-gray-500">€{product.price ?? 0}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <i className="ri-box-line text-4xl mb-2"></i>
                  <p>No hay productos vendidos</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )} {/* 👈 importante: este paréntesis y llave cierran todo el bloque */}


      {activeTab === 'products' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Productos más vendidos */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-trophy-line mr-2 text-yellow-600"></i>
                Top Productos
              </h3>
              <button className="text-blue-600 hover:text-blue-800 font-medium text-sm cursor-pointer whitespace-nowrap">
                Ver todos
              </button>
            </div>

            <div className="space-y-4">
              {stats.topProducts.length > 0 ? (
                stats.topProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold text-sm">
                        {index + 1}
                      </div>
                      <Image
                        src={product.imageUrl || 'https://via.placeholder.com/50x50'}
                        alt={product.name}
                        width={48} // w-12 = 3rem = 48px
                        height={48} // h-12 = 3rem = 48px
                        className="rounded-lg object-cover border border-gray-200"
                      />
                      <div>
                        <p className="font-semibold text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.category?.name || 'Sin categoría'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-1">
                        <i className="ri-shopping-bag-line text-green-600"></i>
                        <p className="font-bold text-green-600">
                          {product.totalSold ?? product.sales ?? 0} ventas
                        </p>
                      </div>
                      <p className="text-sm text-gray-500 font-medium">€{product.price ?? 0}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <i className="ri-box-line text-6xl mb-4"></i>
                  <p className="text-lg">No hay productos vendidos</p>
                </div>
              )}
            </div>
          </div>

          {/* Análisis de rendimiento */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-pulse-line mr-2 text-red-600"></i>
                Métricas de Rendimiento
              </h3>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-medium">Tasa de Conversión</span>
                  <span className="text-2xl font-bold text-green-600">12.5%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '12.5%' }}></div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-medium">Valor Promedio de Pedido</span>
                  <span className="text-2xl font-bold text-blue-600">
                    €{Math.round(stats.totalRevenue / (stats.totalOrders || 1))}
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <i className="ri-arrow-up-line text-green-500"></i>
                  <span>+8.2% vs mes anterior</span>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-medium">Productos Activos</span>
                  <span className="text-2xl font-bold text-purple-600">{stats.totalProducts}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <i className="ri-arrow-up-line text-green-500"></i>
                  <span>+3 nuevos este mes</span>
                </div>
              </div>

              <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4 border border-orange-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-medium">Clientes Activos</span>
                  <span className="text-2xl font-bold text-orange-600">{stats.totalUsers}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <i className="ri-arrow-up-line text-green-500"></i>
                  <span>+15.3% crecimiento</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
