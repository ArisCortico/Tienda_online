'use client';

import { useState, useEffect } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { createPayPalOrder, validateAmount } from '@/lib/paypal';
import { useAuth } from '@/lib/auth-context';

interface PayPalCheckoutProps {
  items: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
    imageUrl?: string;
  }>;
  total: number;
  onSuccess: (orderId: number) => void;
  onError: (error: string) => void;
  onCancel: () => void;
}

export default function PayPalCheckout({ items, total, onSuccess, onError, onCancel }: PayPalCheckoutProps) {
  const { user } = useAuth();
  const [orderId, setOrderId] = useState<number | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [error, setError] = useState<string>('');

  // Validar monto mínimo
  if (!validateAmount(total)) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        El monto mínimo para el pago es €0.01
      </div>
    );
  }

  // Validar que el usuario esté autenticado
  if (!user) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
        Debes iniciar sesión para continuar con el pago
      </div>
    );
  }

  // Crear orden en la base de datos
  const createOrder = async () => {
    if (isCreatingOrder) return;
    
    setIsCreatingOrder(true);
    setError('');

    try {
      const response = await fetch('/api/payments/paypal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map(item => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          userId: user.id, // Usar solo el usuario autenticado
          currency: 'EUR',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al crear el pedido');
      }

      const { orderId: newOrderId } = await response.json();
      setOrderId(newOrderId);
      return newOrderId.toString();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al crear el pedido';
      setError(errorMessage);
      onError(errorMessage);
      throw error;
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // Manejar aprobación del pago
  const onApprove = async (data: any) => {
    try {
      // Confirmar el pago con PayPal
      const response = await fetch('/api/payments/paypal', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          paypalOrderId: data.orderID,
          status: 'COMPLETED',
        }),
      });

      if (!response.ok) {
        throw new Error('Error al confirmar el pago');
      }

      // Pago exitoso
      onSuccess(orderId!);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al confirmar el pago';
      setError(errorMessage);
      onError(errorMessage);
    }
  };

  // Manejar cancelación
  const handleCancel = () => {
    setError('Pago cancelado por el usuario');
    onCancel();
  };

  // Manejar errores
  const handlePayPalError = (err: any) => {
    const errorMessage = 'Error en el proceso de pago de PayPal';
    setError(errorMessage);
    onError(errorMessage);
  };

  return (
    <div className="space-y-6">
      {/* Resumen del pedido */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-3">Resumen del Pedido</h3>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-12 h-12 object-cover rounded"
                />
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-600">
                    Cantidad: {item.quantity}
                  </p>
                </div>
              </div>
              <p className="font-semibold">€{(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 mt-3">
          <div className="flex justify-between items-center text-lg font-bold">
            <span>Total</span>
            <span>€{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Botones de PayPal */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-3">Pagar con PayPal</h3>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <PayPalScriptProvider 
          options={{ 
            clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!,
            currency: "EUR",
            intent: "capture"
          }}
        >
          <PayPalButtons
            style={{ layout: "vertical" }}
            createOrder={createOrder}
            onApprove={onApprove}
            onCancel={handleCancel}
            onError={handlePayPalError}
            disabled={isCreatingOrder}
          />
        </PayPalScriptProvider>
      </div>

      {/* Información de seguridad */}
      <div className="text-center text-sm text-gray-600">
        <p className="flex items-center justify-center">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
          </svg>
          Tu pago está protegido con PayPal
        </p>
      </div>
    </div>
  );
}
