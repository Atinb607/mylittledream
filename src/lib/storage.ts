import { DEFAULT_SAMPLE_ORDERS, DEFAULT_STORE_DATA } from '../data/seed';
import type { Order, StoreData, TrackedOrder } from '../types/store';

const ORDERS_KEY = 'mld_orders_v1';

const API_BASE = (import.meta.env.VITE_API_BASE || '').trim().replace(/\/$/, '');
export const isServerApiEnabled = Boolean(API_BASE);

function mergeWithDefaults(data: Partial<StoreData>): StoreData {
  return {
    settings: { ...DEFAULT_STORE_DATA.settings, ...(data.settings || {}) },
    home: { ...DEFAULT_STORE_DATA.home, ...(data.home || {}) },
    about: { ...DEFAULT_STORE_DATA.about, ...(data.about || {}) },
    categories: Array.isArray(data.categories) ? data.categories : DEFAULT_STORE_DATA.categories,
    products: Array.isArray(data.products) ? data.products : DEFAULT_STORE_DATA.products,
    updatedAt: data.updatedAt || new Date().toISOString(),
  };
}

/**
 * Load public storefront content (edited from the separate Admin Panel website).
 * Reads live API when VITE_API_BASE is set, otherwise uses default starter seed.
 */
export async function loadStoreData(): Promise<StoreData> {
  if (isServerApiEnabled) {
    try {
      const res = await fetch(`${API_BASE}/store.php`, { cache: 'no-store' });
      if (res.ok) {
        const remote = (await res.json()) as StoreData;
        if (remote && remote.settings && Array.isArray(remote.products)) {
          return mergeWithDefaults(remote);
        }
      }
    } catch (err) {
      console.warn('Could not reach store API, falling back to starter content:', err);
    }
  }

  return DEFAULT_STORE_DATA;
}

/** Submit a new customer order (COD or Scan UPI QR confirmation) **/
export async function createOrder(
  order: Order
): Promise<{ ok: boolean; order: Order; error?: string }> {
  if (isServerApiEnabled) {
    try {
      const res = await fetch(`${API_BASE}/orders.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return { ok: false, order, error: body.error || `Order request failed (${res.status})` };
      }
      const data = (await res.json().catch(() => ({ order }))) as { order?: Order };
      return { ok: true, order: data.order || order };
    } catch (err) {
      return { ok: false, order, error: (err as Error).message };
    }
  }

  // Standalone offline / static Netlify preview fallback
  let existing: Order[] = [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    existing = raw ? (JSON.parse(raw) as Order[]) : DEFAULT_SAMPLE_ORDERS;
  } catch {
    existing = DEFAULT_SAMPLE_ORDERS;
  }

  const next = [order, ...existing];
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return { ok: true, order };
}

function toTrackedOrder(order: Order): TrackedOrder {
  return {
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    city: order.customer.city,
    state: order.customer.state,
    pincode: order.customer.pincode,
    items: order.items.map((item) => ({
      name: item.name,
      colorName: item.colorName,
      colorHex: item.colorHex,
      quantity: item.quantity,
      price: item.price,
    })),
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    courierName: order.courierName,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    publicStatusNote: order.publicStatusNote,
  };
}

/** Public Track Order Lookup — requires ALL 3: Order ID, Phone Number, and Email Address **/
export async function lookupOrder(
  orderId: string,
  phone: string,
  email: string
): Promise<TrackedOrder | null> {
  const cleanId = orderId.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanId || cleanPhone.length !== 10 || !cleanEmail) return null;

  if (isServerApiEnabled) {
    try {
      const params = new URLSearchParams({
        action: 'track',
        id: cleanId,
        phone: cleanPhone,
        email: cleanEmail,
      });
      const res = await fetch(`${API_BASE}/orders.php?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { order?: TrackedOrder | null };
        return data.order || null;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Standalone offline / static Netlify preview fallback
  let all: Order[] = DEFAULT_SAMPLE_ORDERS;
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Order[];
      if (Array.isArray(parsed)) all = parsed;
    }
  } catch {
    // ignore
  }

  const found = all.find(
    (o) =>
      o.id.trim().toUpperCase() === cleanId &&
      o.customer.phone.replace(/\D/g, '').slice(-10) === cleanPhone &&
      o.customer.email.trim().toLowerCase() === cleanEmail
  );
  return found ? toTrackedOrder(found) : null;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function generateOrderId(): string {
  const year = new Date().getFullYear();
  const tsPart = Date.now().toString(36).toUpperCase().slice(-3);
  const randPart = Math.floor(100 + Math.random() * 900);
  return `MLD-${year}-${tsPart}${randPart}`;
}

export function buildUpiLink(upiId: string, name: string, amount: number, orderId: string): string {
  const params = new URLSearchParams({
    pa: upiId,
    pn: name,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `Order ${orderId}`,
  });
  return `upi://pay?${params.toString()}`;
}

export function buildWhatsAppOrderMessage(order: Order, brandName: string): string {
  const itemsText = order.items
    .map(
      (item) =>
        `• ${item.name} (${item.colorName}) x${item.quantity} — ${formatINR(item.price * item.quantity)}`
    )
    .join('\n');

  const paymentLine =
    order.paymentMethod === 'UPI_QR'
      ? `Payment: Scan UPI QR (UTR: ${order.upiUtrNumber || 'Pending'})`
      : 'Payment: Cash on Delivery (COD)';

  return [
    `Hello ${brandName}! I just placed an order on mylittledream.in:`,
    ``,
    `Order ID: ${order.id}`,
    `Name: ${order.customer.fullName}`,
    `Phone: +91 ${order.customer.phone}`,
    `Email: ${order.customer.email}`,
    `Address: ${order.customer.address}, ${order.customer.city}, ${order.customer.state} - ${order.customer.pincode}`,
    ``,
    `Items:`,
    itemsText,
    ``,
    `Total Payable: ${formatINR(order.total)}`,
    paymentLine,
    order.customer.notes ? `Note: ${order.customer.notes}` : '',
    ``,
    `Please confirm my order. Thank you!`,
  ]
    .filter(Boolean)
    .join('\n');
}
