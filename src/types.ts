export type Network = 'MTN' | 'Telecel' | 'AirtelTigo';

export interface Bundle {
  id: string;
  network: Network;
  package: string;
  price: number;
  validity: string;
  description?: string;
  active: boolean;
}

export type OrderStatus = 'pending_payment' | 'payment_completed' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface Order {
  id: string;
  userId?: string;
  phoneNumber: string;
  bundleId: string;
  network: Network;
  package: string;
  price: number;
  fee: number;
  total: number;
  status: OrderStatus;
  paymentReference?: string;
  vendorOrderId?: string;
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  trackingInfo?: string;
}

export interface Admin {
  uid: string;
  email: string;
}
