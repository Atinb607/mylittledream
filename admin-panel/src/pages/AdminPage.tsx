import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  FileText,
  FolderKanban,
  Lock,
  LogOut,
  Package,
  Save,
  Settings,
  ShoppingBag,
} from 'lucide-react';
import { DEFAULT_STORE_DATA } from '../data/seed';
import {
  adminLogin,
  adminLogout,
  adminVerifySession,
  deleteOrder,
  formatINR,
  isServerApiEnabled,
  loadOrders,
  loadStoreData,
  resetLocalDraftData,
  saveStoreData,
  STOREFRONT_URL,
  updateOrder,
} from '../lib/storage';
import type { Order, StoreData } from '../types/store';
import { OrdersTab } from './admin/OrdersTab';
import { ProductsTab } from './admin/ProductsTab';
import { CategoriesTab } from './admin/CategoriesTab';
import { ContentTab } from './admin/ContentTab';
import { SettingsTab } from './admin/SettingsTab';

type AdminTab = 'ORDERS' | 'PRODUCTS' | 'CATEGORIES' | 'CONTENT' | 'SETTINGS';

export function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('ORDERS');
  const [store, setStore] = useState<StoreData>(DEFAULT_STORE_DATA);
  const [draft, setDraft] = useState<StoreData>(DEFAULT_STORE_DATA);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    adminVerifySession().then((ok) => {
      setAuthenticated(ok);
      setCheckingAuth(false);
    });
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    loadStoreData().then((data) => {
      setStore(data);
      setDraft(data);
    });
    loadOrders().then(setOrders);
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await adminLogin(password);
    if (res.ok) {
      setAuthenticated(true);
      setPassword('');
    } else {
      setAuthError(res.error || 'Incorrect password');
    }
  };

  const handleLogout = () => {
    adminLogout();
    setAuthenticated(false);
  };

  const patchDraft = (next: StoreData) => {
    setDraft(next);
    setHasUnsaved(true);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSaveToast('');
    const res = await saveStoreData(draft);
    setSaving(false);
    if (res.ok) {
      setStore({ ...draft, updatedAt: new Date().toISOString() });
      setHasUnsaved(false);
      setSaveToast(
        res.mode === 'api'
          ? 'Saved & synced live to main website API.'
          : 'Saved locally.'
      );
      setTimeout(() => setSaveToast(''), 3500);
    } else {
      setSaveToast(`Save failed: ${res.error}`);
    }
  };

  const handleUpdateOrder = async (updated: Order): Promise<boolean> => {
    const res = await updateOrder(updated);
    if (res.ok && res.order) {
      setOrders((prev) => prev.map((o) => (o.id === res.order!.id ? res.order! : o)));
      return true;
    }
    return false;
  };

  const handleDeleteOrder = async (orderId: string) => {
    const res = await deleteOrder(orderId);
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    }
  };

  const handleImportJson = async (data: StoreData) => {
    setDraft(data);
    setHasUnsaved(true);
    setSaveToast('Backup loaded — click "Save & Sync Live" to publish to the main website.');
  };

  const handleResetDefaults = () => {
    const def = resetLocalDraftData();
    setDraft(def);
    setHasUnsaved(true);
    setSaveToast('Defaults loaded into draft — click "Save & Sync Live" to apply.');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <p className="label-tracked text-ink-muted">Checking session...</p>
      </div>
    );
  }

  // Standalone Password Login Gate (NO password hint or storefront admin links)
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md border border-line bg-cream-50 p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-cream-200 text-ink">
            <Lock className="h-5 w-5" />
          </div>
          <div className="mt-5 text-center">
            <span className="label-tracked text-ink-muted">Separate Studio Backend</span>
            <h1 className="mt-1 font-serif text-4xl text-ink">My Little Dream</h1>
            <p className="mt-2 text-xs text-ink-soft">
              Authorized access only. Edit products, site content, Cloudinary media, and customer order
              tracking status.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="adminPass">
                Password
              </label>
              <input
                id="adminPass"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full border border-line bg-cream-100 px-3.5 py-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            {authError && (
              <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full border border-ink bg-ink py-3.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingUpiCount = orders.filter(
    (o) => o.paymentMethod === 'UPI_QR' && o.paymentStatus === 'PENDING_VERIFICATION'
  ).length;
  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'CANCELLED')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-cream-50/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div>
              <span className="font-serif text-2xl text-ink leading-none">
                {draft.settings.brandName} Studio Admin
              </span>
              <span className="ml-2 inline-block border border-line bg-cream-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                {isServerApiEnabled ? 'API Synced' : 'Offline Draft'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={STOREFRONT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 border border-line bg-cream-100 px-3 py-2 text-xs text-ink hover:border-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Live Store
            </a>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className={`inline-flex items-center gap-1.5 border px-4 py-2 label-tracked transition-colors ${
                hasUnsaved
                  ? 'border-ink bg-ink text-cream-50 hover:bg-ink-soft'
                  : 'border-line bg-sage-100 text-ink hover:border-ink'
              }`}
            >
              {hasUnsaved ? <Save className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
              {saving ? 'Saving...' : hasUnsaved ? 'Save & Sync Live' : 'All Synced'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 border border-line px-3 py-2 text-xs text-ink-muted hover:border-ink hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
        {saveToast && (
          <div className="border-t border-line bg-sage-100 px-4 py-2 text-center text-xs text-ink">
            {saveToast}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="border border-line bg-cream-50 p-4">
            <span className="label-tracked text-ink-muted">Total Products</span>
            <p className="mt-1 font-serif text-3xl text-ink">{draft.products.length}</p>
          </div>
          <div className="border border-line bg-peach-100/70 p-4">
            <span className="label-tracked text-ink-soft">Pending UPI Checks</span>
            <p className="mt-1 font-serif text-3xl text-ink">{pendingUpiCount}</p>
          </div>
          <div className="border border-line bg-cream-50 p-4">
            <span className="label-tracked text-ink-muted">Total Orders</span>
            <p className="mt-1 font-serif text-3xl text-ink">{orders.length}</p>
          </div>
          <div className="border border-line bg-sage-50 p-4">
            <span className="label-tracked text-ink-soft">Order Value</span>
            <p className="mt-1 font-serif text-3xl text-ink">{formatINR(totalRevenue)}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-line pb-4">
          {[
            { id: 'ORDERS', label: 'Orders & Track Status', icon: ShoppingBag },
            { id: 'PRODUCTS', label: 'Products & PDP', icon: Package },
            { id: 'CATEGORIES', label: 'Categories', icon: FolderKanban },
            { id: 'CONTENT', label: 'Site Texts & Images', icon: FileText },
            { id: 'SETTINGS', label: 'Settings & UPI QR', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-2 border px-4 py-2.5 label-tracked transition-colors ${
                  tab === item.id
                    ? 'border-ink bg-ink text-cream-50'
                    : 'border-line bg-cream-50 text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab */}
        <div>
          {tab === 'ORDERS' && (
            <OrdersTab
              orders={orders}
              settings={draft.settings}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
            />
          )}
          {tab === 'PRODUCTS' && (
            <ProductsTab
              products={draft.products}
              categories={draft.categories}
              onChange={(products) => patchDraft({ ...draft, products })}
            />
          )}
          {tab === 'CATEGORIES' && (
            <CategoriesTab
              categories={draft.categories}
              onChange={(categories) => patchDraft({ ...draft, categories })}
            />
          )}
          {tab === 'CONTENT' && (
            <ContentTab
              home={draft.home}
              about={draft.about}
              onHomeChange={(home) => patchDraft({ ...draft, home })}
              onAboutChange={(about) => patchDraft({ ...draft, about })}
            />
          )}
          {tab === 'SETTINGS' && (
            <SettingsTab
              settings={draft.settings}
              fullStore={draft}
              onChange={(settings) => patchDraft({ ...draft, settings })}
              onImportJson={handleImportJson}
              onResetDefaults={handleResetDefaults}
            />
          )}
        </div>
      </main>
    </div>
  );
}
