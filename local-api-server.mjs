/**
 * Zero-dependency Local Dev API Server for testing the two separate websites:
 *   - Main Storefront: http://localhost:5173
 *   - Admin Panel:     http://localhost:5174
 * Both proxy /api -> http://127.0.0.1:8787/api, sharing JSON files inside ./local-data/.
 *
 * Set your local admin password via environment variable:
 *   ADMIN_PASSWORD="YourStrongPassword" node local-api-server.mjs
 * (Do NOT hardcode passwords inside storefront source code.)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.API_PORT || 8787);
const DATA_DIR = path.join(__dirname, 'local-data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Password comes from environment variable (never embedded in storefront JS)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
]);

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(res, status, payload, origin = '') {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  res.writeHead(status, headers);
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isAuthorized(req) {
  const auth = req.headers.authorization || '';
  const match = auth.match(/^Bearer\s+(\S+)$/i);
  if (!match) return false;
  const sessions = readJson(SESSIONS_FILE, {});
  const entry = sessions[match[1]];
  return Boolean(entry && entry.expiresAt > Date.now());
}

function generateUniqueOrderId(orders, preferredId) {
  const existingIds = new Set(orders.map((o) => String(o.id || '').toUpperCase()));
  if (preferredId && !existingIds.has(String(preferredId).toUpperCase())) {
    return String(preferredId).trim().toUpperCase();
  }
  const year = new Date().getFullYear();
  let candidate = '';
  do {
    const token = crypto.randomBytes(3).toString('hex').toUpperCase();
    candidate = `MLD-${year}-${token}`;
  } while (existingIds.has(candidate));
  return candidate;
}

function toPublicTrackedOrder(order) {
  return {
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    city: order.customer?.city || '',
    state: order.customer?.state || '',
    pincode: order.customer?.pincode || '',
    items: (order.items || []).map((item) => ({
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

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {}, origin);
    return;
  }

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  try {
    // --- /api/auth.php ---
    if (pathname === '/api/auth.php') {
      const action = url.searchParams.get('action') || '';
      if (action === 'login' && req.method === 'POST') {
        if (!ADMIN_PASSWORD) {
          sendJson(
            res,
            503,
            { error: 'Set ADMIN_PASSWORD env variable when starting local-api-server.mjs.' },
            origin
          );
          return;
        }
        const body = await parseBody(req);
        if (!safeEqual(body.password || '', ADMIN_PASSWORD)) {
          sendJson(res, 401, { error: 'Incorrect admin password' }, origin);
          return;
        }
        const token = crypto.randomBytes(32).toString('hex');
        const sessions = readJson(SESSIONS_FILE, {});
        const now = Date.now();
        for (const [k, v] of Object.entries(sessions)) {
          if (!v || v.expiresAt <= now) delete sessions[k];
        }
        sessions[token] = { createdAt: now, expiresAt: now + TOKEN_TTL_MS };
        writeJson(SESSIONS_FILE, sessions);
        sendJson(res, 200, { token }, origin);
        return;
      }

      if (action === 'verify') {
        if (!isAuthorized(req)) {
          sendJson(res, 401, { error: 'Unauthorized' }, origin);
          return;
        }
        sendJson(res, 200, { ok: true }, origin);
        return;
      }

      sendJson(res, 400, { error: 'Invalid action' }, origin);
      return;
    }

    // --- /api/store.php ---
    if (pathname === '/api/store.php') {
      if (req.method === 'GET') {
        if (!fs.existsSync(STORE_FILE)) {
          sendJson(res, 404, { error: 'Store not initialized yet' }, origin);
          return;
        }
        sendJson(res, 200, readJson(STORE_FILE, {}), origin);
        return;
      }
      if (req.method === 'POST') {
        if (!isAuthorized(req)) {
          sendJson(res, 401, { error: 'Unauthorized' }, origin);
          return;
        }
        const payload = await parseBody(req);
        if (!payload || !payload.settings || !Array.isArray(payload.products)) {
          sendJson(res, 400, { error: 'Invalid store payload' }, origin);
          return;
        }
        payload.updatedAt = new Date().toISOString();
        writeJson(STORE_FILE, payload);
        sendJson(res, 200, { ok: true, updatedAt: payload.updatedAt }, origin);
        return;
      }
      sendJson(res, 405, { error: 'Method not allowed' }, origin);
      return;
    }

    // --- /api/orders.php ---
    if (pathname === '/api/orders.php') {
      const action = url.searchParams.get('action') || '';

      // Public Track Order lookup (REQUIRES Order ID + Phone + Email)
      if (req.method === 'GET' && action === 'track') {
        const id = (url.searchParams.get('id') || '').trim().toUpperCase();
        const phone = (url.searchParams.get('phone') || '').replace(/\D/g, '').slice(-10);
        const email = (url.searchParams.get('email') || '').trim().toLowerCase();

        if (!id || phone.length !== 10 || !email) {
          sendJson(res, 400, { error: 'Order ID, phone, and email are all required' }, origin);
          return;
        }

        const orders = readJson(ORDERS_FILE, []);
        const found = orders.find((o) => {
          const oId = String(o.id || '').trim().toUpperCase();
          const oPhone = String(o.customer?.phone || '').replace(/\D/g, '').slice(-10);
          const oEmail = String(o.customer?.email || '').trim().toLowerCase();
          return oId === id && oPhone === phone && oEmail === email;
        });
        sendJson(res, 200, { order: found ? toPublicTrackedOrder(found) : null }, origin);
        return;
      }

      // Public New Order submission
      if (req.method === 'POST') {
        const order = await parseBody(req);
        if (
          !order ||
          !order.customer?.phone ||
          !order.customer?.email ||
          !Array.isArray(order.items) ||
          order.items.length === 0
        ) {
          sendJson(res, 400, { error: 'Invalid order payload' }, origin);
          return;
        }

        const orders = readJson(ORDERS_FILE, []);
        const now = new Date().toISOString();
        const savedOrder = {
          ...order,
          id: generateUniqueOrderId(orders, order.id),
          createdAt: now,
          updatedAt: now,
          paymentStatus: order.paymentMethod === 'UPI_QR' ? 'PENDING_VERIFICATION' : 'COD_PENDING',
          orderStatus: order.paymentMethod === 'UPI_QR' ? 'PENDING_PAYMENT_CHECK' : 'NEW',
        };
        delete savedOrder.adminNotes;
        orders.unshift(savedOrder);
        writeJson(ORDERS_FILE, orders);
        sendJson(res, 200, { ok: true, order: savedOrder }, origin);
        return;
      }

      // Admin-only routes below
      if (!isAuthorized(req)) {
        sendJson(res, 401, { error: 'Unauthorized' }, origin);
        return;
      }

      if (req.method === 'GET') {
        sendJson(res, 200, { orders: readJson(ORDERS_FILE, []) }, origin);
        return;
      }

      if (req.method === 'PUT') {
        const updated = await parseBody(req);
        if (!updated || !updated.id) {
          sendJson(res, 400, { error: 'Invalid order update' }, origin);
          return;
        }
        const orders = readJson(ORDERS_FILE, []);
        const idx = orders.findIndex((o) => o.id === updated.id);
        if (idx === -1) {
          sendJson(res, 404, { error: 'Order not found' }, origin);
          return;
        }
        orders[idx] = { ...orders[idx], ...updated, updatedAt: new Date().toISOString() };
        writeJson(ORDERS_FILE, orders);
        sendJson(res, 200, { ok: true, order: orders[idx] }, origin);
        return;
      }

      if (req.method === 'DELETE') {
        const id = (url.searchParams.get('id') || '').trim();
        const orders = readJson(ORDERS_FILE, []).filter((o) => o.id !== id);
        writeJson(ORDERS_FILE, orders);
        sendJson(res, 200, { ok: true }, origin);
        return;
      }

      sendJson(res, 405, { error: 'Method not allowed' }, origin);
      return;
    }

    sendJson(res, 404, { error: 'Not found' }, origin);
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Server error' }, origin);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Local API server listening on http://127.0.0.1:${PORT}/api`);
  if (!ADMIN_PASSWORD) {
    console.log('NOTE: ADMIN_PASSWORD is not set — admin login will return 503 until provided.');
  }
});
