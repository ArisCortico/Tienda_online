// Configuración de PayPal
export const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!;

// Tipos para los datos de pago
export interface PayPalOrderData {
  intent: 'CAPTURE';
  purchase_units: Array<{
    amount: {
      currency_code: string;
      value: string;
    };
    description: string;
    custom_id: string; // ID del pedido
  }>;
  application_context: {
    return_url: string;
    cancel_url: string;
  };
}

export interface CreatePayPalOrderParams {
  amount: number;
  currency?: string;
  orderId: string;
  items: Array<{
    productId: number;
    name: string;
    quantity: number;
    price: number;
  }>;
  returnUrl: string;
  cancelUrl: string;
}

// Configuración de monedas soportadas
export const SUPPORTED_CURRENCIES = ['EUR', 'USD'] as const;
export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];

// Configuración por defecto
export const DEFAULT_CURRENCY: SupportedCurrency = 'EUR';

// Función para crear orden de PayPal
export function createPayPalOrder(params: CreatePayPalOrderParams): PayPalOrderData {
  const { amount, currency = DEFAULT_CURRENCY, orderId, items, returnUrl, cancelUrl } = params;
  
  const description = items.map(item => 
    `${item.name} (x${item.quantity})`
  ).join(', ');

  return {
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: currency,
          value: amount.toFixed(2),
        },
        description: `Pedido #${orderId} - ${description}`,
        custom_id: orderId,
      },
    ],
    application_context: {
      return_url: returnUrl,
      cancel_url: cancelUrl,
    },
  };
}

// Función para validar monto mínimo
export function validateAmount(amount: number): boolean {
  return amount >= 0.01; // PayPal requiere al menos 0.01
}

// Función para formatear precio
export function formatPrice(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}
