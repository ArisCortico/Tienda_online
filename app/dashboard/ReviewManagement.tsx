'use client';
import { useState, useEffect } from 'react';


interface User {
  id: number;
  name: string;
  email: string;
  avatar: string; // ✅ añade avatar opcional
}

interface Product {
  id: number;
  name: string;
}

interface Review {
  id: number;
  userId: number;
  productId: number;
  rating: number;
  comment?: string;
  status: string;
  createdAt: string;
  user?: User;
  product?: Product;
}

interface Stats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  averageRating: number;
}

export default function ReviewManagement() {
  const [selectedRating, setSelectedRating] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    averageRating: 0
  });

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/reviews');
      if (!response.ok) {
        throw new Error('Error al obtener reseñas');
      }
      const data = await response.json();
      const reviewsData = Array.isArray(data) ? data : [];
      setReviews(reviewsData);

      // Calcular estadísticas
      const total = reviewsData.length;
      const pending = reviewsData.filter(r => r.status === 'pending' || !r.status).length;
      const approved = reviewsData.filter(r => r.status === 'approved').length;
      const rejected = reviewsData.filter(r => r.status === 'rejected').length;
      const averageRating = total > 0
        ? Number((reviewsData.reduce((sum, review) => sum + (review.rating || 0), 0) / total).toFixed(1))
        : 0;

      setStats({
        total,
        pending,
        approved,
        rejected,
        averageRating
      });
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setError('Error al cargar las reseñas');
    } finally {
      setLoading(false);
    }
  };

  const filteredReviews = reviews.filter(review => {
    const matchesRating = selectedRating === 'all' || review.rating === parseInt(selectedRating);
    const matchesStatus = selectedStatus === 'all' || (review.status || 'pending') === selectedStatus;
    const matchesSearch = review.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRating && matchesStatus && matchesSearch;
  });

  const updateStats = (reviewsData: Review[]) => {
    const total = reviewsData.length;
    const pending = reviewsData.filter(r => r.status === 'pending' || !r.status).length;
    const approved = reviewsData.filter(r => r.status === 'approved').length;
    const rejected = reviewsData.filter(r => r.status === 'rejected').length;
    const averageRating = total > 0
      ? Number((reviewsData.reduce((sum, review) => sum + (review.rating || 0), 0) / total).toFixed(1))
      : 0;

    setStats({
      total,
      pending,
      approved,
      rejected,
      averageRating
    });
  };

  const handleApproveReview = async (reviewId: number) => {
    try {
      const response = await fetch('/api/reviews/approve', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reviewId, status: 'approved' }),
      });

      if (response.ok) {
        // Actualizar el estado local
        const updatedReviews = reviews.map(review =>
          review.id === reviewId ? { ...review, status: 'approved' } : review
        );
        setReviews(updatedReviews);
        updateStats(updatedReviews);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Error al aprobar reseña');
      }
    } catch (error) {
      console.error('Error approving review:', error);
      alert('Error al aprobar reseña');
    }
  };

  const handleRejectReview = async (reviewId: number) => {
    try {
      const response = await fetch('/api/reviews/approve', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reviewId, status: 'rejected' }),
      });

      if (response.ok) {
        // Actualizar el estado local
        const updatedReviews = reviews.map(review =>
          review.id === reviewId ? { ...review, status: 'rejected' } : review
        );
        setReviews(updatedReviews);
        updateStats(updatedReviews);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Error al rechazar reseña');
      }
    } catch (error) {
      console.error('Error rejecting review:', error);
      alert('Error al rechazar reseña');
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta reseña?')) {
      try {
        const response = await fetch(`/api/reviews?id=${reviewId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          fetchReviews(); // Recargar reseñas
        } else {
          const errorData = await response.json();
          alert(errorData.error || 'Error al eliminar reseña');
        }
      } catch (error) {
        console.error('Error deleting review:', error);
        alert('Error al eliminar reseña');
      }
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'Aprobada';
      case 'pending': return 'Pendiente';
      case 'rejected': return 'Rechazada';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Reseñas</h2>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="text-center py-16">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando reseñas...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Reseñas</h2>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center">
            <i className="ri-error-warning-line text-red-600 text-xl mr-3"></i>
            <div>
              <h3 className="text-red-800 font-medium">Error al cargar reseñas</h3>
              <p className="text-red-600 text-sm mt-1">{error}</p>
              <button
                onClick={fetchReviews}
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Reseñas</h2>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <i className="ri-chat-1-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total Reseñas</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <i className="ri-time-line text-yellow-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Pendientes</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Aprobadas</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <i className="ri-close-line text-red-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Rechazadas</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <i className="ri-star-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Promedio</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.averageRating}/5</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar reseñas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                  <i className="ri-search-line text-gray-400"></i>
                </div>
              </div>
            </div>

            <div className="lg:w-48">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendientes</option>
                <option value="approved">Aprobadas</option>
                <option value="rejected">Rechazadas</option>
              </select>
            </div>

            <div className="lg:w-48">
              <select
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              >
                <option value="all">Todas las calificaciones</option>
                <option value="5">5 estrellas</option>
                <option value="4">4 estrellas</option>
                <option value="3">3 estrellas</option>
                <option value="2">2 estrellas</option>
                <option value="1">1 estrella</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredReviews.length > 0 ? (
            filteredReviews.map((review) => (
              <div key={review.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <img
                      src={review.user?.avatar || 'https://cdn-icons-png.flaticon.com/512/4555/4555030.png'}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-gray-900">{review.user?.name || 'Usuario'}</h4>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-500">{review.product?.name || 'Producto'}</span>
                      </div>

                      <div className="flex items-center space-x-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i
                            key={star}
                            className={`ri-star-${star <= review.rating ? 'fill' : 'line'} ${getRatingColor(review.rating)}`}
                          ></i>
                        ))}
                        <span className="text-sm text-gray-500 ml-2">({review.rating}/5)</span>
                      </div>

                      <p className="text-gray-700 text-sm mb-2">{review.comment || 'Sin comentario'}</p>

                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>{review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'N/A'}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(review.status || 'pending')}`}>
                          {getStatusText(review.status || 'pending')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {review.status !== 'approved' && (
                      <button
                        onClick={() => handleApproveReview(review.id)}
                        className="p-1 text-green-600 hover:text-green-800 cursor-pointer"
                        title="Aprobar reseña"
                      >
                        <i className="ri-check-line"></i>
                      </button>
                    )}
                    {review.status !== 'rejected' && (
                      <button
                        onClick={() => handleRejectReview(review.id)}
                        className="p-1 text-red-600 hover:text-red-800 cursor-pointer"
                        title="Rechazar reseña"
                      >
                        <i className="ri-close-line"></i>
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="p-1 text-gray-600 hover:text-gray-800 cursor-pointer"
                      title="Eliminar reseña"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16">
              <i className="ri-chat-1-line text-6xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay reseñas</h3>
              <p className="text-gray-500">
                {searchTerm || selectedRating !== 'all'
                  ? 'No se encontraron reseñas con los filtros aplicados'
                  : 'Aún no hay reseñas registradas'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}