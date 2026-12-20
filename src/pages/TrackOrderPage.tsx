import React, { useState } from 'react';
import { Check, ExternalLink, MessageCircle, Search, Truck } from 'lucide-react';
import { formatINR, lookupOrder } from '../lib/storage';
import { useStore } from '../context/StoreContext';
import type { OrderStatus, TrackedOrder } from '../types/store';

const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'Order Received',
  PENDING_PAYMENT_CHECK: 'Verifying UPI Payment',
  CONFIRMED: 'Order Confirmed',
  IN_MAKING: 'Being Hand-Crocheted',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const TIMELINE_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'NEW', label: 'Order Received' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'IN_MAKING', label: 'Hand-Crocheting' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function getStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'NEW':
    case 'PENDING_PAYMENT_CHECK':
      return 0;
    case 'CONFIRMED':
      return 1;
    case 'IN_MAKING':
      return 2;
    case 'SHIPPED':
      return 3;
    case 'DELIVERED':
      return 4;
    default:
      return -1;
  }
}

export function TrackOrderPage() {
  const { store } = useStore();
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackedOrder | null | undefined>(undefined);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (!orderId.trim()) return setFormError('Please enter your Order ID.');
    if (cleanPhone.length !== 10) return setFormError('Please enter a valid 10-digit mobile number.');
    if (!email.trim() || !email.includes('@')) return setFormError('Please enter a valid email address.');

    setLoading(true);
    const found = await lookupOrder(orderId, cleanPhone, email);
    setResult(found);
    setLoading(false);
  };

  const activeStep = result ? getStepIndex(result.orderStatus) : -1;

  return (
    <div className="bg-cream-100 py-14 md:py-20">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="text-center">
          <span className="label-tracked text-ink-muted">Pan-India Dispatch</span>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Track your order</h1>
          <p className="mt-3 text-sm text-ink-soft">
            Enter the Order ID, 10-digit mobile number, and email address used at checkout to check
            your live order status.
          </p>
        </div>

        <form onSubmit={handleLookup} className="mt-8 border border-line bg-cream-50 p-6 space-y-4">
          <div>
            <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="trackOrderId">
              Order ID *
            </label>
            <input
              id="trackOrderId"
              type="text"
              autoComplete="off"
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value.toUpperCase())}
              placeholder="e.g. MLD-2026-1001"
              className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm font-mono text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div>
            <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="trackPhone">
              10-Digit Mobile Number *
            </label>
            <div className="flex">
              <span className="inline-flex items-center border border-r-0 border-line bg-cream-200 px-3 text-xs text-ink-soft">
                +91
              </span>
              <input
                id="trackPhone"
                type="tel"
                autoComplete="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="trackEmail">
              Email Address *
            </label>
            <input
              id="trackEmail"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {formError && (
            <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 border border-ink bg-ink py-3 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            {loading ? 'Checking...' : 'Check Order Status'}
          </button>
        </form>

        {result === null && (
          <div className="mt-6 border border-line bg-blush-50 p-5 text-center text-sm text-ink-soft">
            No matching order found. Please make sure your Order ID, mobile number, and email address
            all match the details used when placing the order.
          </div>
        )}

        {result && (
          <div className="mt-6 border border-line bg-cream-50 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <span className="label-tracked text-ink-muted">Order ID</span>
                <p className="font-serif text-2xl text-ink">{result.id}</p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Placed on {new Date(result.createdAt).toLocaleDateString('en-IN')}
                  {result.updatedAt
                    ? ` · Updated ${new Date(result.updatedAt).toLocaleDateString('en-IN')}`
                    : ''}
                </p>
              </div>
              <span
                className={`border border-line px-3 py-1 label-tracked text-ink ${
                  result.orderStatus === 'CANCELLED' ? 'bg-blush-100' : 'bg-sage-100'
                }`}
              >
                {STATUS_LABELS[result.orderStatus] || result.orderStatus}
              </span>
            </div>

            {/* Visual Status Timeline */}
            {result.orderStatus !== 'CANCELLED' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-5 gap-1.5">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const done = idx <= activeStep;
                    return (
                      <div key={step.key} className="flex flex-col items-center text-center">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] ${
                            done
                              ? 'border-ink bg-ink text-cream-50'
                              : 'border-line bg-cream-100 text-ink-muted'
                          }`}
                        >
                          {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </div>
                        <span
                          className={`mt-1.5 text-[10px] leading-tight ${
                            done ? 'text-ink font-medium' : 'text-ink-muted'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {result.orderStatus === 'PENDING_PAYMENT_CHECK' && (
                  <p className="border border-line bg-peach-100/70 px-3 py-2 text-xs text-ink-soft">
                    We have received your UPI payment reference and are verifying it with our bank.
                  </p>
                )}
              </div>
            ) : (
              <p className="border border-line bg-blush-50 px-3 py-2.5 text-xs text-ink-soft">
                This order has been cancelled. Reach out on WhatsApp if you have any questions.
              </p>
            )}

            {/* Status Update Note from Studio */}
            {result.publicStatusNote && (
              <div className="border border-line bg-cream-100 p-3.5 text-xs leading-relaxed text-ink">
                <span className="label-tracked text-ink-muted block mb-1">Latest Update</span>
                {result.publicStatusNote}
              </div>
            )}

            {/* Courier / Tracking Details */}
            {(result.courierName || result.trackingNumber || result.trackingUrl) && (
              <div className="border border-line bg-sage-50 p-3.5 text-xs space-y-1.5">
                <p className="inline-flex items-center gap-1.5 label-tracked text-ink">
                  <Truck className="h-3.5 w-3.5" /> Shipment Details
                </p>
                {result.courierName && (
                  <p className="text-ink-soft">
                    Courier: <strong className="text-ink">{result.courierName}</strong>
                  </p>
                )}
                {result.trackingNumber && (
                  <p className="text-ink-soft">
                    Tracking No.:{' '}
                    <span className="font-mono font-medium text-ink">{result.trackingNumber}</span>
                  </p>
                )}
                {result.trackingUrl && (
                  <a
                    href={result.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-ink underline underline-offset-4 pt-1"
                  >
                    Track on Courier Site <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            <div className="space-y-1.5 text-sm border-t border-line pt-3">
              <p className="text-ink-soft">
                Payment:{' '}
                <strong className="text-ink">
                  {result.paymentMethod === 'UPI_QR' ? 'Scan UPI QR' : 'Cash on Delivery'} (
                  {result.paymentStatus.replace(/_/g, ' ')})
                </strong>
              </p>
              <p className="text-ink-soft">
                Total: <strong className="text-ink">{formatINR(result.total)}</strong>
              </p>
              <p className="text-ink-soft">
                Shipping to: {result.city}, {result.state} - {result.pincode}
              </p>
            </div>

            <div className="border-t border-line pt-3">
              <p className="label-tracked text-ink-muted mb-2">Items</p>
              <ul className="space-y-1 text-sm text-ink">
                {result.items.map((item, idx) => (
                  <li key={idx}>
                    {item.name} ({item.colorName}) × {item.quantity}
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={`https://wa.me/${store.settings.whatsappNumber}?text=${encodeURIComponent(
                `Hi, checking status of my order ${result.id}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink underline underline-offset-4"
            >
              <MessageCircle className="h-4 w-4" /> Need help? Message on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
