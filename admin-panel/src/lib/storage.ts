import { DEFAULT_SAMPLE_ORDERS, DEFAULT_STORE_DATA } from '../data/seed';
import type { Order, StoreData } from '../types/store';

const STORE_KEY = 'mld_admin_store_draft_v1';
const ORDERS_KEY = 'mld_admin_orders_cache_v1';
const TOKEN_KEY = 'mld_admin_token_v1';

const API_BASE = (import.meta.env.VITE_API_BASE || '').trim().replace(/\/$/, '');
export const isServerApiEnabled = Boolean(API_BASE);

export const STOREFRONT_URL = (
  import.meta.env.VITE_STOREFRONT_URL ||
  (import.meta.env.DEV ? 'http://localhost:5173' : 'https://mylittledream.in')
).replace(/\/$/, '');

export function getAdminToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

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
      console.warn('Could not reach store API:', err);
    }
  }

  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return mergeWithDefaults(JSON.parse(raw) as StoreData);
  } catch {
    // ignore
  }
  return DEFAULT_STORE_DATA;
}

export async function saveStoreData(
  data: StoreData
): Promise<{ ok: boolean; mode: 'api' | 'local'; error?: string }> {
  const stamped: StoreData = { ...data, updatedAt: new Date().toISOString() };

  if (isServerApiEnabled) {
    const token = getAdminToken();
    try {
      const res = await fetch(`${API_BASE}/store.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(stamped),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return { ok: false, mode: 'api', error: body.error || `Server returned ${res.status}` };
      }
      localStorage.setItem(STORE_KEY, JSON.stringify(stamped));
      return { ok: true, mode: 'api' };
    } catch (err) {
      return { ok: false, mode: 'api', error: (err as Error).message };
    }
  }

  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(stamped));
    return { ok: true, mode: 'local' };
  } catch (err) {
    return { ok: false, mode: 'local', error: (err as Error).message };
  }
}

export function resetLocalDraftData(): StoreData {
  localStorage.removeItem(STORE_KEY);
  return DEFAULT_STORE_DATA;
}

export async function loadOrders(): Promise<Order[]> {
  if (isServerApiEnabled) {
    const token = getAdminToken();
    try {
      const res = await fetch(`${API_BASE}/orders.php`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as { orders?: Order[] };
        if (Array.isArray(data.orders)) return data.orders;
      }
    } catch (err) {
      console.warn('Could not load orders from API:', err);
    }
  }

  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Order[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_SAMPLE_ORDERS;
}

export async function updateOrder(
  updated: Order
): Promise<{ ok: boolean; order?: Order; error?: string }> {
  const stamped: Order = { ...updated, updatedAt: new Date().toISOString() };

  if (isServerApiEnabled) {
    const token = getAdminToken();
    try {
      const res = await fetch(`${API_BASE}/orders.php`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(stamped),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return { ok: false, error: body.error || `Failed (${res.status})` };
      }
      return { ok: true, order: stamped };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  }

  const existing = await loadOrders();
  const next = existing.map((o) => (o.id === stamped.id ? stamped : o));
  localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  return { ok: true, order: stamped };
}

export async function deleteOrder(orderId: string): Promise<{ ok: boolean }> {
  if (isServerApiEnabled) {
    const token = getAdminToken();
    try {
      const res = await fetch(`${API_BASE}/orders.php?id=${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return { ok: res.ok };
    } catch {
      return { ok: false };
    }
  }

  const existing = await loadOrders();
  const next = existing.filter((o) => o.id !== orderId);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  return { ok: true };
}

/** Server-side Admin Authentication (NO password stored in client JS) **/
export async function adminLogin(password: string): Promise<{ ok: boolean; error?: string }> {
  if (!isServerApiEnabled) {
    return {
      ok: false,
      error: 'VITE_API_BASE is not configured. Connect this Admin Panel to your API endpoint to sign in.',
    };
  }

  try {
    const res = await fetch(`${API_BASE}/auth.php?action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.token) {
      setAdminToken(data.token);
      return { ok: true };
    }
    return { ok: false, error: data.error || 'Incorrect password' };
  } catch (err) {
    return { ok: false, error: `Could not reach auth API: ${(err as Error).message}` };
  }
}

export async function adminVerifySession(): Promise<boolean> {
  const token = getAdminToken();
  if (!token || !isServerApiEnabled) return false;

  try {
    const res = await fetch(`${API_BASE}/auth.php?action=verify`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) setAdminToken(null);
    return res.ok;
  } catch {
    return false;
  }
}

export function adminLogout() {
  setAdminToken(null);
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
