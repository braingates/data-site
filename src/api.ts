import { doc, getDoc, collection, addDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db, auth } from './firebase';
import { Order, OrderStatus, Network, Bundle } from './types';

// Mock Bundles if not in DB
export const MOCK_BUNDLES: Bundle[] = [
  { id: 'at-1', network: 'AirtelTigo', package: '1GB', price: 4.98, validity: '90 days', active: true },
  { id: 'at-2', network: 'AirtelTigo', package: '2GB', price: 9.80, validity: '90 days', active: true },
  { id: 'at-5', network: 'AirtelTigo', package: '5GB', price: 21.90, validity: '90 days', active: true },
  { id: 'mtn-1', network: 'MTN', package: '1GB', price: 4.98, validity: '90 days', active: true },
  { id: 'mtn-2', network: 'MTN', package: '2GB', price: 10.20, validity: '90 days', active: true },
  { id: 'mtn-5', network: 'MTN', package: '5GB', price: 23.80, validity: '90 days', active: true },
  { id: 'mtn-10', network: 'MTN', package: '10GB', price: 44.90, validity: '90 days', active: true },
  { id: 'tele-2', network: 'Telecel', package: '2GB', price: 10.90, validity: '90 days', active: true },
  { id: 'tele-5', network: 'Telecel', package: '5GB', price: 24.90, validity: '90 days', active: true },
  { id: 'tele-10', network: 'Telecel', package: '10GB', price: 44.80, validity: '90 days', active: true },
];

export const NETWORK_PREFIXES: Record<Network, string[]> = {
  MTN: ['024', '054', '055', '059', '025'],
  Telecel: ['020', '050'],
  AirtelTigo: ['027', '057', '026', '056'],
};

export function validateNetwork(number: string, network: Network): boolean {
  const prefix = number.slice(0, 3);
  return NETWORK_PREFIXES[network].includes(prefix);
}

export async function createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) {
  const userId = auth.currentUser?.uid;
  const docRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    userId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  
  return docRef.id;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, extra: Partial<Order> = {}) {
  const docRef = doc(db, 'orders', orderId);
  await updateDoc(docRef, {
    status,
    updatedAt: Date.now(),
    ...extra,
  });
}

export async function cancelOrder(orderId: string) {
  await updateOrderStatus(orderId, 'cancelled');
}

export async function ensureAdmin(uid: string, email: string) {
  if (email === 'desmondjallah@gmail.com') {
    await setDoc(doc(db, 'admins', uid), { email, registeredAt: Date.now() }, { merge: true });
    return true;
  }
  return false;
}

// Simulated Vendor API
export async function simulateVendorProcess(orderId: string, network: Network) {
  // 1. Move to processing
  await updateOrderStatus(orderId, 'processing');
  
  // 2. Simulate delay and tracking info
  setTimeout(async () => {
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    if (orderDoc.exists() && orderDoc.data().status === 'cancelled') return;

    await updateOrderStatus(orderId, 'completed', {
      vendorOrderId: `VEND-${Math.random().toString(36).substring(7).toUpperCase()}`,
      trackingInfo: `Bundle successfully delivered to your number. TxID: ${Math.random().toString(36).substring(5)}`,
    });
  }, 10000); // 10 seconds simulation
}
