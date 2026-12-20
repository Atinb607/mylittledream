import { useEffect, useState } from 'react';
import { Check, CheckCircle2, MessageCircle, Save, Trash2 } from 'lucide-react';
import type { Order, OrderStatus, PaymentStatus, SiteSettings } from '../../types/store';
import { formatINR } from '../../lib/storage';

interface OrdersTabProps {
  orders: Order[];
  settings: SiteSettings;
  onUpdateOrder: (order: Order) => Promise<boolean>;
  onDeleteOrder: (orderId: string) => Promise<void>;
}

const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'NEW', label: 'Order Received' },
  { value: 'PENDING_PAYMENT_CHECK', label: 'Verifying UPI Payment' },
  { value: 'CONFIRMED', label: 'Order Confirmed' },
  { value: 'IN_MAKING', label: 'Being Hand-Crocheted' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'PENDING_VERIFICATION',
  'PAID',
  'COD_PENDING',
  'FAILED',
  'REFUNDED',
];

export function OrdersTab({ orders, settings, onUpdateOrder, onDeleteOrder }: OrdersTabProps) {
  const [filter, setFilter] = useState<'ALL' | 'PENDING_UPI' | 'COD' | 'CONFIRMED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(orders[0]?.id || null);

  // Local editing state for tracking fields so changes save cleanly on button press
  const [draft, setDraft] = useState<Order | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const filtered = orders.filter((o) => {
    if (filter === 'PENDING_UPI' && !(o.paymentMethod === 'UPI_QR' && o.paymentStatus === 'PENDING_VERIFICATION')) {
      return false;
    }
    if (filter === 'COD' && o.paymentMethod !== 'COD') return false;
    if (filter === 'CONFIRMED' && !['CONFIRMED', 'IN_MAKING', 'SHIPPED', 'DELIVERED'].includes(o.orderStatus)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.phone.includes(q) ||
        o.customer.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedSource = orders.find((o) => o.id === selectedId) || filtered[0] || null;

  useEffect(() => {
    setDraft(selectedSource);
  }, [selectedSource?.id, selectedSource?.updatedAt]);

  useEffect(() => {
    setSavedNotice('');
  }, [selectedSource?.id]);

  const handleSaveOrder = async (override?: Order) => {
    const target = override || draft;
    if (!target) return;
    setSavingOrder(true);
    setSavedNotice('');
    const ok = await onUpdateOrder(target);
    setSavingOrder(false);
    if (ok) {
      setSavedNotice('Order & customer tracking status updated.');
      setTimeout(() => setSavedNotice(''), 3000);
    } else {
      setSavedNotice('Could not update order. Please check API connection.');
    }
  };

  const quickVerifyUpi = (order: Order) => {
    const next: Order = {
      ...order,
      paymentStatus: 'PAID',
      orderStatus: 'CONFIRMED',
      publicStatusNote:
        order.publicStatusNote || 'UPI payment verified. Your handmade order is now confirmed!',
    };
    setDraft(next);
    handleSaveOrder(next);
  };

  const hasOrderChanges =
    draft && selectedSource && JSON.stringify(draft) !== JSON.stringify(selectedSource);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: `All (${orders.length})` },
            {
              id: 'PENDING_UPI',
              label: `Pending UPI Check (${
                orders.filter((o) => o.paymentMethod === 'UPI_QR' && o.paymentStatus === 'PENDING_VERIFICATION').length
              })`,
            },
            { id: 'COD', label: `COD (${orders.filter((o) => o.paymentMethod === 'COD').length})` },
            {
              id: 'CONFIRMED',
              label: `Confirmed+ (${
                orders.filter((o) => ['CONFIRMED', 'IN_MAKING', 'SHIPPED', 'DELIVERED'].includes(o.orderStatus)).length
              })`,
            },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id as typeof filter)}
              className={`px-3.5 py-2 label-tracked border transition-colors ${
                filter === btn.id
                  ? 'border-ink bg-ink text-cream-50'
                  : 'border-line bg-cream-50 text-ink-soft hover:border-ink'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Order ID, name, phone or email..."
          className="w-full sm:w-72 border border-line bg-cream-50 px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Order List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[720px] overflow-y-auto pr-1">
          {filtered.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => setSelectedId(order.id)}
              className={`w-full border p-4 text-left transition-colors ${
                draft?.id === order.id
                  ? 'border-ink bg-cream-50'
                  : 'border-line bg-cream-100/80 hover:border-ink-soft'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-ink">{order.id}</p>
                  <p className="text-xs text-ink-soft mt-0.5 truncate">{order.customer.fullName}</p>
                  <p className="text-[11px] text-ink-muted truncate">{order.customer.email}</p>
                </div>
                <span className="font-serif text-lg text-ink shrink-0">{formatINR(order.total)}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="border border-line bg-cream-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ink">
                  {order.paymentMethod === 'UPI_QR' ? 'UPI QR' : 'COD'}
                </span>
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                    order.paymentStatus === 'PENDING_VERIFICATION'
                      ? 'bg-peach-100 text-ink border border-line'
                      : order.paymentStatus === 'PAID'
                      ? 'bg-sage-100 text-ink border border-line'
                      : 'bg-cream-50 text-ink-soft border border-line'
                  }`}
                >
                  {order.paymentStatus.replace(/_/g, ' ')}
                </span>
                <span className="px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] bg-lavender-50 border border-line text-ink-soft">
                  {ORDER_STATUSES.find((s) => s.value === order.orderStatus)?.label || order.orderStatus}
                </span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="border border-dashed border-line bg-cream-50 p-8 text-center text-sm text-ink-muted">
              No matching orders found.
            </div>
          )}
        </div>

        {/* Selected Order Details */}
        <div className="lg:col-span-7">
          {draft ? (
            <div className="border border-line bg-cream-50 p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="label-tracked text-ink-muted">Order &amp; Tracking Control</span>
                  <h3 className="font-serif text-3xl text-ink">{draft.id}</h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Placed {new Date(draft.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {draft.paymentMethod === 'UPI_QR' &&
                    draft.paymentStatus === 'PENDING_VERIFICATION' && (
                      <button
                        type="button"
                        onClick={() => quickVerifyUpi(draft)}
                        className="inline-flex items-center gap-1.5 border border-ink bg-sage-100 px-3 py-2 label-tracked text-ink hover:bg-ink hover:text-cream-50 transition-colors"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verify UPI
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => handleSaveOrder()}
                    disabled={savingOrder}
                    className={`inline-flex items-center gap-1.5 border px-3.5 py-2 label-tracked transition-colors ${
                      hasOrderChanges
                        ? 'border-ink bg-ink text-cream-50 hover:bg-ink-soft'
                        : 'border-line bg-cream-100 text-ink hover:border-ink'
                    }`}
                  >
                    {hasOrderChanges ? <Save className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    {savingOrder ? 'Saving...' : 'Save Status'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete order ${draft.id}?`)) onDeleteOrder(draft.id);
                    }}
                    className="border border-line p-2 text-ink-muted hover:text-red-700 hover:border-red-300"
                    title="Delete order"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {savedNotice && (
                <div className="border border-line bg-sage-100 px-3.5 py-2 text-xs text-ink">
                  {savedNotice}
                </div>
              )}

              {/* Payment & Tracking Status Box */}
              <div className="border border-line bg-cream-100 p-4 space-y-4 text-sm">
                <p className="label-tracked text-ink">Payment &amp; Customer Track Status</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.12em] text-ink-muted block mb-1">
                      Payment Status
                    </label>
                    <select
                      value={draft.paymentStatus}
                      onChange={(e) =>
                        setDraft({ ...draft, paymentStatus: e.target.value as PaymentStatus })
                      }
                      className="w-full border border-line bg-cream-50 px-3 py-2 text-xs text-ink"
                    >
                      {PAYMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.12em] text-ink-muted block mb-1">
                      Track Order Status (Live on Storefront)
                    </label>
                    <select
                      value={draft.orderStatus}
                      onChange={(e) =>
                        setDraft({ ...draft, orderStatus: e.target.value as OrderStatus })
                      }
                      className="w-full border border-line bg-cream-50 px-3 py-2 text-xs text-ink"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Public Tracking Details shown to customer on /track-order */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-line pt-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.12em] text-ink-muted block mb-1">
                      Courier Partner (Public)
                    </label>
                    <input
                      type="text"
                      value={draft.courierName || ''}
                      onChange={(e) => setDraft({ ...draft, courierName: e.target.value })}
                      placeholder="e.g. Delhivery, BlueDart, India Post"
                      className="w-full border border-line bg-cream-50 px-3 py-2 text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.12em] text-ink-muted block mb-1">
                      AWB / Tracking Number (Public)
                    </label>
                    <input
                      type="text"
                      value={draft.trackingNumber || ''}
                      onChange={(e) => setDraft({ ...draft, trackingNumber: e.target.value })}
                      placeholder="Courier tracking ID"
                      className="w-full border border-line bg-cream-50 px-3 py-2 text-xs font-mono text-ink"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] uppercase tracking-[0.12em] text-ink-muted block mb-1">
                      Courier Tracking URL (Optional, Public)
                    </label>
                    <input
                      type="url"
                      value={draft.trackingUrl || ''}
                      onChange={(e) => setDraft({ ...draft, trackingUrl: e.target.value })}
                      placeholder="https://www.delhivery.com/track/package/..."
                      className="w-full border border-line bg-cream-50 px-3 py-2 text-xs font-mono text-ink"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] uppercase tracking-[0.12em] text-ink-muted block mb-1">
                      Public Status Update Message (Shown on Track Order page)
                    </label>
                    <input
                      type="text"
                      value={draft.publicStatusNote || ''}
                      onChange={(e) => setDraft({ ...draft, publicStatusNote: e.target.value })}
                      placeholder="e.g. Currently crocheting your bag — dispatch expected Friday."
                      className="w-full border border-line bg-cream-50 px-3 py-2 text-xs text-ink"
                    />
                  </div>
                </div>

                {draft.paymentMethod === 'UPI_QR' && (
                  <div className="border-t border-line pt-3 text-xs space-y-2">
                    <p>
                      <span className="text-ink-muted">Submitted UTR / Ref:</span>{' '}
                      <span className="font-mono font-semibold text-ink">
                        {draft.upiUtrNumber || 'Not provided'}
                      </span>
                    </p>
                    {draft.upiScreenshotDataUrl && (
                      <div>
                        <p className="text-ink-muted mb-1">
                          Uploaded Screenshot ({draft.upiScreenshotName || 'proof'}):
                        </p>
                        <img
                          src={draft.upiScreenshotDataUrl}
                          alt="UPI payment proof"
                          className="max-h-48 border border-line bg-cream-50"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="border border-line p-3.5">
                  <p className="label-tracked text-ink-muted mb-1.5">Customer</p>
                  <p className="font-medium text-ink">{draft.customer.fullName}</p>
                  <p className="text-xs text-ink-soft">+91 {draft.customer.phone}</p>
                  <p className="text-xs text-ink-soft">{draft.customer.email}</p>
                  <a
                    href={`https://wa.me/91${draft.customer.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                      `Hi ${draft.customer.fullName}, regarding your ${settings.brandName} order ${draft.id}: Status is now ${
                        ORDER_STATUSES.find((s) => s.value === draft.orderStatus)?.label || draft.orderStatus
                      }.${draft.publicStatusNote ? ` ${draft.publicStatusNote}` : ''}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-ink underline underline-offset-4"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Customer
                  </a>
                </div>
                <div className="border border-line p-3.5">
                  <p className="label-tracked text-ink-muted mb-1.5">Shipping Address</p>
                  <p className="text-xs leading-relaxed text-ink-soft">
                    {draft.customer.address}
                    {draft.customer.landmark ? `, ${draft.customer.landmark}` : ''}
                    <br />
                    {draft.customer.city}, {draft.customer.state} — {draft.customer.pincode}
                  </p>
                  {draft.customer.notes && (
                    <p className="mt-2 text-xs italic text-ink-muted">Note: {draft.customer.notes}</p>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="border-t border-line pt-4">
                <p className="label-tracked text-ink-muted mb-2">Ordered Items</p>
                <ul className="divide-y divide-line border border-line bg-cream-100/50">
                  {draft.items.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                      <span>
                        {item.name} <span className="text-ink-muted">({item.colorName})</span> × {item.quantity}
                      </span>
                      <span className="font-serif text-base">{formatINR(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-end gap-6 text-sm">
                  <span className="text-ink-muted">Shipping: {formatINR(draft.shippingFee)}</span>
                  <span className="font-semibold text-ink">Total: {formatINR(draft.total)}</span>
                </div>
              </div>

              {/* Private Internal Notes */}
              <div>
                <label className="label-tracked text-ink-muted block mb-1.5">
                  Internal Admin Notes (Private — never shown to customer)
                </label>
                <textarea
                  rows={2}
                  value={draft.adminNotes || ''}
                  onChange={(e) => setDraft({ ...draft, adminNotes: e.target.value })}
                  placeholder="UTR checked date, supplier notes, yarn batch..."
                  className="w-full border border-line bg-cream-100/60 px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-line bg-cream-50 p-12 text-center text-sm text-ink-muted">
              Select an order to verify payment and update its tracking status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
