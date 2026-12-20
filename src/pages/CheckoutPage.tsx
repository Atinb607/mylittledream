import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Truck,
  Upload,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import {
  buildUpiLink,
  buildWhatsAppOrderMessage,
  createOrder,
  formatINR,
  generateOrderId,
} from '../lib/storage';
import { SmartImage } from '../components/SmartImage';
import type { Order, PaymentMethod } from '../types/store';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { store } = useStore();
  const { settings } = store;

  // Draft Order ID generated once so customer can reference it in UPI note immediately
  const [draftOrderId] = useState(() => generateOrderId());

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI_QR');
  const [upiUtrNumber, setUpiUtrNumber] = useState('');
  const [upiConfirmed, setUpiConfirmed] = useState(false);
  const [codConfirmed, setCodConfirmed] = useState(false);
  const [screenshotName, setScreenshotName] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const shippingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= settings.freeShippingThreshold ? 0 : settings.flatShippingFee;
  }, [subtotal, settings.freeShippingThreshold, settings.flatShippingFee]);

  const codFee = paymentMethod === 'COD' ? settings.codFee : 0;
  const total = subtotal + shippingFee + codFee;

  const upiDeepLink = buildUpiLink(settings.upiId, settings.upiAccountName, total, draftOrderId);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(settings.upiId).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Please upload a payment screenshot smaller than 1.5 MB.');
      return;
    }
    setError('');
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setScreenshotDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/\D/g, '');
    const cleanPincode = pincode.replace(/\D/g, '');

    if (!fullName.trim()) return setError('Please enter your full name.');
    if (cleanPhone.length !== 10) return setError('Please enter a valid 10-digit Indian mobile number.');
    if (!email.trim() || !email.includes('@')) return setError('Please enter a valid email address.');
    if (!address.trim()) return setError('Please enter your complete delivery address.');
    if (!city.trim()) return setError('Please enter your city.');
    if (cleanPincode.length !== 6) return setError('Please enter a valid 6-digit Indian pincode.');

    if (paymentMethod === 'UPI_QR') {
      const cleanUtr = upiUtrNumber.trim();
      if (cleanUtr.length < 8) {
        return setError('Please enter your UPI Transaction / UTR Reference Number after paying via QR.');
      }
      if (!upiConfirmed) {
        return setError('Please confirm that you have completed the UPI payment.');
      }
    } else if (!codConfirmed) {
      return setError('Please confirm your Cash on Delivery order commitment.');
    }

    setSubmitting(true);
    const order: Order = {
      id: draftOrderId,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: fullName.trim(),
        phone: cleanPhone,
        email: email.trim(),
        address: address.trim(),
        landmark: landmark.trim() || undefined,
        city: city.trim(),
        state,
        pincode: cleanPincode,
        notes: notes.trim() || undefined,
      },
      items,
      subtotal,
      shippingFee,
      codFee,
      discount: 0,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'UPI_QR' ? 'PENDING_VERIFICATION' : 'COD_PENDING',
      orderStatus: paymentMethod === 'UPI_QR' ? 'PENDING_PAYMENT_CHECK' : 'NEW',
      upiUtrNumber: paymentMethod === 'UPI_QR' ? upiUtrNumber.trim() : undefined,
      upiPaidConfirmation: paymentMethod === 'UPI_QR' ? upiConfirmed : undefined,
      upiScreenshotName: paymentMethod === 'UPI_QR' ? screenshotName || undefined : undefined,
      upiScreenshotDataUrl: paymentMethod === 'UPI_QR' ? screenshotDataUrl || undefined : undefined,
    };

    const res = await createOrder(order);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not place order. Please try again.');
      return;
    }

    setPlacedOrder(res.order);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Confirmation Screen
  if (placedOrder) {
    const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
      buildWhatsAppOrderMessage(placedOrder, settings.brandName)
    )}`;

    return (
      <div className="bg-cream-100 py-14 md:py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="border border-line bg-cream-50 p-8 sm:p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-100 text-ink">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <span className="mt-5 block label-tracked text-ink-muted">Order Received</span>
            <h1 className="mt-2 font-serif text-4xl text-ink">Thank you, {placedOrder.customer.fullName}!</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {placedOrder.paymentMethod === 'UPI_QR'
                ? 'Your order and UPI UTR reference have been logged for manual payment verification. Once verified by our team, we will begin handcrafting your piece.'
                : 'Your Cash on Delivery order has been received! We will confirm your address and dispatch timeline shortly via WhatsApp.'}
            </p>

            <div className="mt-7 border border-line bg-cream-100 p-5 text-left space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="label-tracked text-ink-muted">Order ID</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-ink">{placedOrder.id}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(placedOrder.id).catch(() => {});
                      setCopiedOrderId(true);
                      setTimeout(() => setCopiedOrderId(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 border border-line bg-cream-50 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-ink hover:border-ink"
                  >
                    <Copy className="h-3 w-3" /> {copiedOrderId ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="label-tracked text-ink-muted">Payment Method</span>
                <span className="text-ink">
                  {placedOrder.paymentMethod === 'UPI_QR' ? 'Scan UPI QR' : 'Cash on Delivery'}
                </span>
              </div>
              {placedOrder.upiUtrNumber && (
                <div className="flex justify-between">
                  <span className="label-tracked text-ink-muted">UTR / Ref No.</span>
                  <span className="font-mono text-xs text-ink">{placedOrder.upiUtrNumber}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="label-tracked text-ink-muted">Status</span>
                <span className="text-ink">
                  {placedOrder.paymentMethod === 'UPI_QR' ? 'Pending Payment Verification' : 'Order Placed (COD)'}
                </span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 mt-2">
                <span className="label-tracked text-ink">Total Payable</span>
                <span className="font-serif text-xl text-ink">{formatINR(placedOrder.total)}</span>
              </div>
              <p className="pt-2 text-[11px] text-ink-muted">
                Save your Order ID — use your <strong>Order ID</strong>, <strong>mobile number</strong>,
                and <strong>email address</strong> on the Track Order page anytime.
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-ink bg-ink px-6 py-3.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Confirm on WhatsApp
              </a>
              <Link
                to="/track-order"
                className="inline-flex items-center justify-center border border-ink/40 bg-cream-50 px-6 py-3.5 label-tracked text-ink hover:border-ink transition-colors"
              >
                Track Order
              </Link>
            </div>

            <Link to="/" className="mt-6 inline-block text-xs text-ink-muted underline underline-offset-4">
              Continue browsing mylittledream.in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Bag State
  if (items.length === 0) {
    return (
      <div className="bg-cream-100 py-24 px-4 text-center">
        <h1 className="font-serif text-4xl text-ink">Your bag is empty</h1>
        <p className="mt-3 text-sm text-ink-muted">Add a handmade crochet piece before checking out.</p>
        <Link
          to="/"
          className="mt-6 inline-block border border-ink bg-ink px-7 py-3 label-tracked text-cream-50"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  const remainingForFree = Math.max(0, settings.freeShippingThreshold - subtotal);

  return (
    <div className="bg-cream-100 py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-line pb-6">
          <nav className="label-tracked text-ink-muted">
            <Link to="/" className="hover:text-ink">
              Home
            </Link>{' '}
            / <span className="text-ink">Checkout</span>
          </nav>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Complete your order</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Shipping all over India · No payment gateway fees · Pay via Scan UPI QR or Cash on Delivery
          </p>
        </div>

        <form onSubmit={handlePlaceOrder} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Form Steps */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Contact Information */}
            <section className="border border-line bg-cream-50 p-6">
              <div className="flex items-center gap-3 border-b border-line pb-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-200 font-serif text-sm text-ink">
                  1
                </span>
                <h2 className="font-serif text-2xl text-ink">Contact Information</h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="fullName">
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="phone">
                    WhatsApp / Mobile Number *
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center border border-r-0 border-line bg-cream-200 px-3 text-xs text-ink-soft">
                      +91
                    </span>
                    <input
                      id="phone"
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit number"
                      className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="email">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Step 2: Pan-India Delivery Address */}
            <section className="border border-line bg-cream-50 p-6">
              <div className="flex items-center gap-3 border-b border-line pb-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-200 font-serif text-sm text-ink">
                  2
                </span>
                <h2 className="font-serif text-2xl text-ink">Pan-India Delivery Address</h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="address">
                    House / Flat No., Building &amp; Street *
                  </label>
                  <textarea
                    id="address"
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Full street address"
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="landmark">
                    Landmark (Optional)
                  </label>
                  <input
                    id="landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near park, school, etc."
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="city">
                    City *
                  </label>
                  <input
                    id="city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="pincode">
                    Pincode *
                  </label>
                  <input
                    id="pincode"
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit pincode"
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="state">
                    State *
                  </label>
                  <select
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tracked text-ink-soft block mb-1.5" htmlFor="notes">
                    Order Note / Custom Colour Request (Optional)
                  </label>
                  <input
                    id="notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gift message or colour preference"
                    className="w-full border border-line bg-cream-100/70 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Step 3: Payment Method (Scan UPI QR OR Cash on Delivery) */}
            <section className="border border-line bg-cream-50 p-6">
              <div className="flex items-center gap-3 border-b border-line pb-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-200 font-serif text-sm text-ink">
                  3
                </span>
                <h2 className="font-serif text-2xl text-ink">Payment Confirmation</h2>
              </div>

              <p className="mt-3 text-xs text-ink-muted">
                Order Reference: <strong className="text-ink">{draftOrderId}</strong> · No online gateway
                needed — choose direct Scan UPI QR or Cash on Delivery.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI_QR')}
                  className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                    paymentMethod === 'UPI_QR'
                      ? 'border-ink bg-cream-100'
                      : 'border-line bg-cream-50 hover:border-ink-soft'
                  }`}
                >
                  <QrCode className="h-5 w-5 shrink-0 text-ink mt-0.5" />
                  <div>
                    <p className="label-tracked text-ink">Scan UPI QR</p>
                    <p className="mt-1 text-xs text-ink-muted">GPay, PhonePe, Paytm · Manual UTR verify</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                    paymentMethod === 'COD'
                      ? 'border-ink bg-cream-100'
                      : 'border-line bg-cream-50 hover:border-ink-soft'
                  }`}
                >
                  <Truck className="h-5 w-5 shrink-0 text-ink mt-0.5" />
                  <div>
                    <p className="label-tracked text-ink">Cash on Delivery</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Pay at doorstep {settings.codFee > 0 ? `(+${formatINR(settings.codFee)})` : '(No extra fee)'}
                    </p>
                  </div>
                </button>
              </div>

              {/* UPI QR Payment Confirmation Panel */}
              {paymentMethod === 'UPI_QR' ? (
                <div className="mt-6 border border-line bg-sage-50/70 p-5 space-y-5">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 items-center">
                    <div className="sm:col-span-5">
                      <div className="mx-auto max-w-[200px] border border-line bg-cream-50 p-2">
                        <SmartImage
                          src={settings.upiQrImageUrl}
                          alt="Scan UPI QR Code to Pay"
                          aspectClass="aspect-square"
                          bgColor="#FFFEF9"
                          placeholderLabel="UPI QR Slot"
                          placeholderSublabel="Upload QR in Admin Settings"
                          width={400}
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-7 space-y-3 text-sm">
                      <p className="font-serif text-2xl text-ink">
                        Pay exactly <span className="underline underline-offset-4">{formatINR(total)}</span>
                      </p>
                      <p className="text-xs leading-relaxed text-ink-soft">
                        Scan the QR code with any UPI app (GPay, PhonePe, Paytm, BHIM). Mention{' '}
                        <strong>{draftOrderId}</strong> in the payment note if possible.
                      </p>

                      <div className="flex items-center justify-between gap-2 border border-line bg-cream-50 px-3 py-2">
                        <div className="min-w-0">
                          <span className="block text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                            UPI ID
                          </span>
                          <span className="font-mono text-xs text-ink truncate block">
                            {settings.upiId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="shrink-0 inline-flex items-center gap-1 border border-line bg-cream-100 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.1em] text-ink hover:border-ink"
                        >
                          <Copy className="h-3 w-3" /> {copiedUpi ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      <a
                        href={upiDeepLink}
                        className="inline-flex items-center gap-1.5 text-xs text-ink underline underline-offset-4 hover:text-ink-soft"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open UPI app on mobile
                      </a>
                    </div>
                  </div>

                  {/* UTR & Proof Verification */}
                  <div className="border-t border-line pt-4 space-y-4">
                    <div>
                      <label className="label-tracked text-ink block mb-1.5" htmlFor="utr">
                        UPI Transaction ID / 12-Digit UTR Number *
                      </label>
                      <input
                        id="utr"
                        type="text"
                        value={upiUtrNumber}
                        onChange={(e) => setUpiUtrNumber(e.target.value)}
                        placeholder="e.g. 435219876543"
                        className="w-full border border-line bg-cream-50 px-3.5 py-2.5 text-sm font-mono text-ink focus:border-ink focus:outline-none"
                      />
                      <p className="mt-1 text-[11px] text-ink-muted">
                        Our team verifies this UTR against our bank/UPI statement before confirming your order.
                      </p>
                    </div>

                    <div>
                      <label className="label-tracked text-ink-soft block mb-1.5">
                        Payment Screenshot (Optional)
                      </label>
                      <label className="flex cursor-pointer items-center gap-3 border border-dashed border-line bg-cream-50 px-4 py-3 text-xs text-ink-soft hover:border-ink transition-colors">
                        <Upload className="h-4 w-4 shrink-0" />
                        <span className="truncate">
                          {screenshotName || 'Attach screenshot (JPG / PNG, max 1.5 MB)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshotChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-ink-soft">
                      <input
                        type="checkbox"
                        checked={upiConfirmed}
                        onChange={(e) => setUpiConfirmed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-ink"
                      />
                      <span>
                        I have transferred <strong>{formatINR(total)}</strong> via UPI and entered the
                        correct UTR/Reference number above.
                      </span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-6 border border-line bg-blush-50/70 p-5 space-y-4">
                  <p className="font-serif text-2xl text-ink">
                    Pay {formatINR(total)} at your doorstep
                  </p>
                  <p className="text-xs leading-relaxed text-ink-soft">{settings.codAdvanceNote}</p>
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-ink-soft">
                    <input
                      type="checkbox"
                      checked={codConfirmed}
                      onChange={(e) => setCodConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-ink"
                    />
                    <span>
                      I confirm my Cash on Delivery order and will be available on WhatsApp/call for quick
                      dispatch confirmation.
                    </span>
                  </label>
                </div>
              )}

              {error && (
                <div className="mt-5 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full border border-ink bg-ink py-4 label-tracked text-cream-50 hover:bg-transparent hover:text-ink disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? 'Confirming Order...'
                  : paymentMethod === 'UPI_QR'
                  ? `Submit UPI Payment Confirmation (${formatINR(total)})`
                  : `Confirm COD Order (${formatINR(total)})`}
              </button>
            </section>
          </div>

          {/* Right: Sticky Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 border border-line bg-cream-50 p-6">
              <h2 className="font-serif text-2xl text-ink border-b border-line pb-3">
                Order Summary
              </h2>

              <ul className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={`${item.productId}-${item.colorName}`} className="flex gap-3">
                    <div className="h-16 w-14 shrink-0 overflow-hidden border border-line bg-cream-200">
                      <SmartImage
                        src={item.imageUrl}
                        alt={item.name}
                        placeholderLabel=""
                        placeholderSublabel=""
                        width={120}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-base text-ink truncate">{item.name}</p>
                      <p className="text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                        {item.colorName} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-serif text-base text-ink shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {remainingForFree > 0 ? (
                <p className="mt-5 border border-line bg-cream-100 p-3 text-xs text-ink-soft">
                  Add <strong>{formatINR(remainingForFree)}</strong> more for free pan-India shipping.
                </p>
              ) : (
                <p className="mt-5 border border-line bg-sage-50 p-3 text-xs text-ink">
                  Free pan-India shipping applied to your order!
                </p>
              )}

              <div className="mt-5 border-t border-line pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-ink-soft">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span>Pan-India Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-ink-soft">
                    <span>COD Handling</span>
                    <span>{formatINR(codFee)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-3">
                  <span className="label-tracked text-ink">Total Payable</span>
                  <span className="font-serif text-2xl text-ink">{formatINR(total)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-[11px] text-ink-muted">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Manual verification protects every order. No third-party gateway fees.</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
