'use client';
import { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface DashboardStatsProps {
  onTabChange?: (tabId: string) => void;
}

/** ===== Tipos de datos ===== */
type OrderStatusSlice = {
  name: 'Completados' | 'Procesando' | 'Pendientes' | 'Cancelados' | string;
  value: number;
  color?: string;
};

type CategorySlice = {
  name: string;
  value: number;
  color?: string;
};

type MonthlyRevenuePoint = {
  month: string;
  ingresos: number;
  pedidos: number;
  usuarios: number;
};

type DailyPoint = {
  day: string;
  pedidos: number;
  ingresos: number;
};

type RecentOrder = {
  id?: number | string;
  total?: number;
  status?: 'completed' | 'processing' | 'pending' | 'cancelled' | string;
  createdAt?: string | Date;
  user?: { name?: string } | null;
};

type TopProduct = {
  name: string;
  price?: number;
  sales?: number;
  category?: { name?: string } | null;
};

type DashboardState = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: RecentOrder[];
  topProducts: TopProduct[];
  monthlyRevenue: MonthlyRevenuePoint[];
  ordersByStatus: OrderStatusSlice[];
  salesByCategory: CategorySlice[];
  dailyOrders: DailyPoint[];
};

export default function DashboardStats({ onTabChange }: DashboardStatsProps = {}) {
  const [stats, setStats] = useState<DashboardState>({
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'orders' | 'products'>('overview');

  // Colores
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
  const RADIAN = Math.PI / 180;

  useEffect(() => {
    fetchStats();
  }, []);

  /** ===== Helpers de normalización ===== */
  const normalizeMonthlyRevenue = (arr: any[] | undefined): MonthlyRevenuePoint[] => {
    if (!Array.isArray(arr)) return [];
    return arr.map((item) => ({
      month: String(item.month ?? item.Month ?? item.mes ?? ''),
      ingresos: Number(item.ingresos ?? item.revenue ?? item.total ?? 0),
      pedidos: Number(item.pedidos ?? item.orders ?? 0),
      usuarios: Number(item.usuarios ?? item.users ?? 0),
    }));
  };

  // Convierte cualquier forma del backend a {name,value,color}
  const normalizeOrdersByStatus = (source: any[] | undefined): OrderStatusSlice[] => {
    if (!Array.isArray(source)) return [];
    // Si ya viene como {name,value} lo respetamos
    if (source.every(s => 'name' in s && 'value' in s)) {
      return source.map((s, i) => ({
        name: String(s.name),
        value: Number(s.value ?? 0),
        color: s.color ?? COLORS[i % COLORS.length],
      }));
    }
    // Si viene como contadores por claves, lo mapeamos
    // Esperamos propiedades tipo completed/processing/pending/cancelled o similares
    const completed = Number(source.find((x: any) => x.completed ?? x.Completados)?.completed ?? 0);
    const processing = Number(source.find((x: any) => x.processing ?? x.Procesando)?.processing ?? 0);
    const pending = Number(source.find((x: any) => x.pending ?? x.Pendientes)?.pending ?? 0);
    const cancelled = Number(source.find((x: any) => x.cancelled ?? x.Cancelados)?.cancelled ?? 0);

    // Si el formato anterior no aplica, intentamos detectar un único objeto con esas keys
    const byKeys = typeof source[0] === 'object' && source.length === 1 ? source[0] : null;

    const c = byKeys ? Number(byKeys.completed ?? byKeys.Completados ?? 0) : completed;
    const p = byKeys ? Number(byKeys.processing ?? byKeys.Procesando ?? 0) : processing;
    const pe = byKeys ? Number(byKeys.pending ?? byKeys.Pendientes ?? 0) : pending;
    const ca = byKeys ? Number(byKeys.cancelled ?? byKeys.Cancelados ?? 0) : cancelled;

    // Si no pudimos inferir nada, generamos ejemplo
    const hasAny = c + p + pe + ca > 0;
    const base = hasAny
      ? { completed: c, processing: p, pending: pe, cancelled: ca }
      : { completed: 15, processing: 8, pending: 5, cancelled: 2 };

    return [
      { name: 'Completados', value: base.completed, color: '#10B981' },
      { name: 'Procesando', value: base.processing, color: '#3B82F6' },
      { name: 'Pendientes', value: base.pending, color: '#F59E0B' },
      { name: 'Cancelados', value: base.cancelled, color: '#EF4444' }
    ];
  };

  const normalizeCategoryStats = (arr: any[] | undefined): CategorySlice[] => {
    if (!Array.isArray(arr)) return [];
    return arr.map((cat, i) => ({
      name: String(cat.name ?? cat.category ?? 'Sin categoría'),
      value: Number(cat.value ?? cat.count ?? cat.total ?? 0),
      color: COLORS[i % COLORS.length],
    }));
  };

  const normalizeRecentOrders = (arr: any[] | undefined): RecentOrder[] =>
    Array.isArray(arr) ? arr as RecentOrder[] : [];

  const normalizeTopProducts = (arr: any[] | undefined): TopProduct[] =>
    Array.isArray(arr) ? arr as TopProduct[] : [];

  /** ======= Fetch ======= */
  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/dashboard/stats');
      if (!response.ok) throw new Error('Error al obtener estadísticas');
      const data = await response.json();
      console.log('Dashboard data received:', data);

      const monthlyRevenue: MonthlyRevenuePoint[] =
        (Array.isArray(data.monthlyRevenue) && data.monthlyRevenue.length > 0)
          ? normalizeMonthlyRevenue(data.monthlyRevenue)
          : generateMonthlyRevenue(data.recentOrders || []);

      const ordersByStatus: OrderStatusSlice[] =
        (Array.isArray(data.ordersByStatus) && data.ordersByStatus.length > 0)
          ? normalizeOrdersByStatus(data.ordersByStatus)
          : generateOrdersByStatus(data.recentOrders || []);

      const salesByCategory: CategorySlice[] =
        (Array.isArray(data.categoryStats) && data.categoryStats.length > 0)
          ? normalizeCategoryStats(data.categoryStats)
          : generateSalesByCategory(data.topProducts || []);

      const dailyOrders: DailyPoint[] = generateDailyOrders(data.recentOrders || []);

      setStats({
        totalRevenue: Number(data.totalRevenue || 0),
        totalOrders: Number(data.totalOrders || 0),
        totalProducts: Number(data.totalProducts || 0),
        totalUsers: Number(data.totalUsers || 0),
        recentOrders: normalizeRecentOrders(data.recentOrders),
        topProducts: normalizeTopProducts(data.topProducts),
        monthlyRevenue,
        ordersByStatus,
        salesByCategory,
        dailyOrders: Array.isArray(data.dailyOrders)
          ? data.dailyOrders.map((item: any) => ({
            day: String(item.day ?? item.Day ?? ''),
            pedidos: Number(item.pedidos ?? item.orders ?? 0),
            ingresos: Number(item.ingresos ?? item.revenue ?? 0),
          }))
          : dailyOrders,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('Error al cargar las estadísticas');

      // Fallback local
      try {
        const [productsResponse, ordersResponse, usersResponse] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/orders'),
          fetch('/api/users')
        ]);

        const [products, orders, users] = await Promise.all([
          productsResponse.json(),
          ordersResponse.json(),
          usersResponse.json(),
        ]);

        const ordersArray: RecentOrder[] = Array.isArray(orders) ? orders : [];
        const productsArray: TopProduct[] = Array.isArray(products) ? products : [];
        const usersArray: any[] = Array.isArray(users) ? users : [];

        const totalRevenue = ordersArray.reduce((sum, o) => sum + (o.total || 0), 0);
        const totalOrders = ordersArray.length;
        const totalProducts = productsArray.length;
        const totalUsers = usersArray.length;

        const recentOrders = ordersArray.slice(0, 5);

        const productSales: TopProduct[] = productsArray
          .map((p: any) => ({ ...p, sales: p.orderItems?.length ?? p.sales ?? 0 }))
          .sort((a: any, b: any) => (b.sales ?? 0) - (a.sales ?? 0))
          .slice(0, 5);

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
          dailyOrders,
        });
      } catch (fallbackError) {
        console.error('Error en fallback:', fallbackError);
        setError('No se pudieron cargar las estadísticas');
      }
    } finally {
      setLoading(false);
    }
  };

  /** ===== Generadores mock ===== */
  const generateMonthlyRevenue = (orders: any[]): MonthlyRevenuePoint[] => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const currentMonth = new Date().getMonth();
    return months.map((month, index) => {
      const baseRevenue = Math.random() * 5000 + 2000;
      const isCurrentOrPast = index <= currentMonth;
      return {
        month,
        ingresos: isCurrentOrPast ? Math.round(baseRevenue) : 0,
        pedidos: isCurrentOrPast ? Math.round(baseRevenue / 100) : 0,
        usuarios: isCurrentOrPast ? Math.round(baseRevenue / 200) : 0,
      };
    });
  };

  type OrderStatus = "completed" | "processing" | "pending" | "cancelled";

  const generateOrdersByStatus = (orders: RecentOrder[]): OrderStatusSlice[] => {
    const statusData: Record<OrderStatus, number> = {
      completed: 0,
      processing: 0,
      pending: 0,
      cancelled: 0,
    };

    orders.forEach((o) => {
      if (o.status && o.status in statusData) {
        statusData[o.status as OrderStatus]++; // 👈 ahora TypeScript no se queja
      }
    });

    if (orders.length === 0) {
      statusData.completed = 15;
      statusData.processing = 8;
      statusData.pending = 5;
      statusData.cancelled = 2;
    }

    return [
      { name: "Completados", value: statusData.completed, color: "#10B981" },
      { name: "Procesando", value: statusData.processing, color: "#3B82F6" },
      { name: "Pendientes", value: statusData.pending, color: "#F59E0B" },
      { name: "Cancelados", value: statusData.cancelled, color: "#EF4444" },
    ];
  };


  const generateSalesByCategory = (products: TopProduct[]): CategorySlice[] => {
    const byCat: Record<string, number> = {};
    products.forEach((p: any) => {
      const name = p?.category?.name ?? 'Sin categoría';
      byCat[name] = (byCat[name] ?? 0) + (p.totalSold ?? p.sales ?? 1);
    });
    if (Object.keys(byCat).length === 0) {
      byCat['Páginas Web'] = 12; byCat['Aplicaciones'] = 8; byCat['E-commerce'] = 15;
    }
    return Object.entries(byCat).map(([name, value], i) => ({
      name, value: Number(value), color: COLORS[i % COLORS.length]
    }));
  };

  const generateDailyOrders = (orders: any[]): DailyPoint[] => {
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    return days.map((day) => ({
      day,
      pedidos: Math.round(Math.random() * 20 + 5),
      ingresos: Math.round(Math.random() * 2000 + 500),
    }));
  };

  // Etiqueta custom del Pie
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="12" fontWeight="bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  /** ====== UI (sin cambios relevantes salvo tipos) ====== */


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
          {['overview', 'sales', 'orders', 'products'].map((tabId) => {
            const label = tabId.charAt(0).toUpperCase() + tabId.slice(1);
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                onClick={() => {
                  setActiveTab(tabId as any);
                  if (onTabChange) onTabChange(tabId);
                }}
                className={`px-6 py-3 -mb-px border-b-2 font-medium text-sm ${
                  isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {label}
              </button>
            );
          })}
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
                  <XAxis
                    dataKey="month"
                    stroke="#6b7280"
                    fontSize={12}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={12}
                    tickFormatter={(value) => `€${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value: any) => [`€${value}`, 'Ingresos']}
                  />
                  <Area
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#3B82F6"
                    fill="url(#colorRevenue)"
                    strokeWidth={3}
                  />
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
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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
        <div className="space-y-6">
          {/* KPIs de Ventas */}
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-line-chart-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+12.5%</span>
              </div>
              <h3 className="text-sm font-medium text-blue-100 mb-1">Ventas del Mes</h3>
              <p className="text-2xl font-bold">€{(stats.totalRevenue * 0.3).toLocaleString()}</p>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-money-dollar-circle-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+8.2%</span>
              </div>
              <h3 className="text-sm font-medium text-green-100 mb-1">Ticket Promedio</h3>
              <p className="text-2xl font-bold">€{stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders) : 0}</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-shopping-bag-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+15.3%</span>
              </div>
              <h3 className="text-sm font-medium text-purple-100 mb-1">Conversión</h3>
              <p className="text-2xl font-bold">{((stats.totalOrders / Math.max(stats.totalUsers, 1)) * 100).toFixed(1)}%</p>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-trophy-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+5.7%</span>
              </div>
              <h3 className="text-sm font-medium text-orange-100 mb-1">ROI</h3>
              <p className="text-2xl font-bold">285%</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Gráfico de barras de ventas por categoría */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <i className="ri-bar-chart-line mr-2 text-purple-600"></i>
                  Ventas por Categoría
                </h3>
                <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center">
                  <i className="ri-download-line mr-1"></i>
                  Exportar
                </button>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.salesByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar
                      dataKey="value"
                      fill="#8B5CF6"
                      radius={[4, 4, 0, 0]}
                      animationDuration={1000}
                    />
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
                <select className="text-sm border border-gray-300 rounded-lg px-3 py-1 text-gray-600">
                  <option>Esta semana</option>
                  <option>Semana pasada</option>
                  <option>Último mes</option>
                </select>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.dailyOrders}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="day"
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="#6b7280"
                      fontSize={12}
                    />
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
        </div>
      )}

      {/* Pestaña de Pedidos */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Alertas de pedidos */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                  <i className="ri-time-line text-yellow-600 text-lg"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-yellow-800">Pendientes</h4>
                  <p className="text-yellow-600 text-sm">{stats.ordersByStatus.find(o => o.name === 'Pendientes')?.value || 0} pedidos esperando</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                  <i className="ri-truck-line text-blue-600 text-lg"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-800">En Proceso</h4>
                  <p className="text-blue-600 text-sm">{stats.ordersByStatus.find(o => o.name === 'Procesando')?.value || 0} pedidos en preparación</p>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-4">
                  <i className="ri-error-warning-line text-red-600 text-lg"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-red-800">Urgentes</h4>
                  <p className="text-red-600 text-sm">3 pedidos requieren atención</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de pedidos recientes */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-shopping-cart-line mr-2 text-blue-600"></i>
                Pedidos Recientes
              </h3>
              <div className="flex items-center space-x-3">
                <button
                  onClick={fetchStats}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center"
                >
                  <i className="ri-refresh-line mr-1"></i>
                  Actualizar
                </button>
                <button
                  onClick={() => onTabChange && onTabChange('orders')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 flex items-center"
                >
                  <i className="ri-add-line mr-1"></i>
                  Nuevo Pedido
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.recentOrders.slice(0, 10).map((order: any, index: number) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{order.id || (1000 + index)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                            <i className="ri-user-line text-gray-600 text-sm"></i>
                          </div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.user?.name || `Cliente ${index + 1}`}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        €{(order.total || Math.random() * 500 + 50).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${(order.status || 'pending') === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : (order.status || 'pending') === 'processing'
                            ? 'bg-blue-100 text-blue-800'
                            : (order.status || 'pending') === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                          {order.status === 'completed' ? 'Completado'
                            : order.status === 'processing' ? 'Procesando'
                              : order.status === 'pending' ? 'Pendiente'
                                : 'Cancelado'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString('es-ES')
                          : new Date().toLocaleDateString('es-ES')
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button className="text-blue-600 hover:text-blue-900">
                            <i className="ri-eye-line"></i>
                          </button>
                          <button className="text-green-600 hover:text-green-900">
                            <i className="ri-edit-line"></i>
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Pestaña de Productos */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Top productos cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-400 to-green-500 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-star-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">#1</span>
              </div>
              <h3 className="text-sm font-medium text-green-100 mb-1">Producto Estrella</h3>
              <p className="text-xl font-bold">{stats.topProducts[0]?.name || 'Página Web Profesional'}</p>
              <p className="text-sm text-green-100 mt-2">
                {stats.topProducts[0]?.sales || 25} ventas este mes
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-trending-up-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-green-300 text-green-800 px-2 py-1 rounded-full">+25%</span>
              </div>
              <h3 className="text-sm font-medium text-blue-100 mb-1">Más Crecimiento</h3>
              <p className="text-xl font-bold">{stats.topProducts[1]?.name || 'App Móvil'}</p>
              <p className="text-sm text-blue-100 mt-2">Crecimiento del 25% vs mes anterior</p>
            </div>

            <div className="bg-gradient-to-br from-purple-400 to-purple-500 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-eye-line text-white text-xl"></i>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Hot</span>
              </div>
              <h3 className="text-sm font-medium text-purple-100 mb-1">Más Visto</h3>
              <p className="text-xl font-bold">{stats.topProducts[2]?.name || 'E-commerce'}</p>
              <p className="text-sm text-purple-100 mt-2">1,234 vistas esta semana</p>
            </div>
          </div>

          {/* Lista de productos más vendidos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="ri-box-line mr-2 text-purple-600"></i>
                Productos Más Vendidos
              </h3>
              <button
                onClick={() => onTabChange && onTabChange('products')}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 flex items-center"
              >
                <i className="ri-add-line mr-1"></i>
                Nuevo Producto
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[...stats.topProducts,
                { name: 'Landing Page', price: 299, sales: 18, category: { name: 'Páginas Web' } },
                { name: 'Sistema CRM', price: 1299, sales: 12, category: { name: 'Aplicaciones' } },
                { name: 'Tienda Online', price: 899, sales: 22, category: { name: 'E-commerce' } }
                ].slice(0, 6).map((product: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <i className="ri-box-line text-purple-600 text-lg"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{product.name}</h4>
                        <p className="text-sm text-gray-500">
                          {product.category?.name || 'General'} • {product.sales || Math.floor(Math.random() * 30 + 5)} ventas
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">€{product.price || Math.floor(Math.random() * 1000 + 200)}</p>
                      <div className="flex items-center text-sm text-green-600">
                        <i className="ri-arrow-up-line mr-1"></i>
                        +{Math.floor(Math.random() * 20 + 5)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
