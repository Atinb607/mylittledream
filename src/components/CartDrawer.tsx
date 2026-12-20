import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/storage';
import { SmartImage } from './SmartImage';

export function CartDrawer() {
  const { items, isOpen, closeCart, subtotal, totalItems, updateQuantity, removeItem, addToCart } = useCart();
  const { store } = useStore();
  const { settings, products } = store;

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / Math.max(1, settings.freeShippingThreshold)) * 100);

  // Suggest one upsell product not already in the cart
  const cartIds = new Set(items.map((i) => i.productId));
  const upsell = products.find((p) => !cartIds.has(p.id) && p.inStock);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside
        className="relative flex h-full w-full max-w-md flex-col border-l border-line bg-cream-100 shadow-2xl"
        aria-label="Shopping Bag"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl text-ink">Shopping Bag</h2>
            <p className="label-tracked text-ink-muted mt-0.5">
              {totalItems} {totalItems === 1 ? 'Piece' : 'Pieces'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center border border-line bg-cream-50 text-ink hover:border-ink transition-colors"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-line bg-sage-50 px-6 py-3">
          {remainingForFreeShipping > 0 ? (
            <p className="text-xs text-ink-soft">
              Add <span className="font-semibold text-ink">{formatINR(remainingForFreeShipping)}</span> more for{' '}
              <span className="font-semibold text-ink">Free Pan-India Shipping</span>.
            </p>
          ) : (
            <p className="text-xs font-medium text-ink">
              Free Pan-India Shipping unlocked on your order.
            </p>
          )}
          <div className="mt-2 h-1.5 w-full bg-cream-200 overflow-hidden">
            <div
              className="h-full bg-ink transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cream-200 text-ink-muted">
                <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
              </div>
              <p className="font-serif text-2xl text-ink">Your bag is empty</p>
              <p className="mt-2 text-sm text-ink-muted max-w-xs">
                Explore handcrafted pastel crochet pieces made with quiet care.
              </p>
              <Link
                to="/bestsellers"
                onClick={closeCart}
                className="mt-6 border border-ink bg-ink px-6 py-2.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
              >
                Explore Bestsellers
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.colorName}`}
                  className="flex gap-4 border border-line bg-cream-50 p-3"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={closeCart}
                    className="h-24 w-20 shrink-0 overflow-hidden bg-cream-200"
                  >
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.name}
                      placeholderLabel="Photo"
                      placeholderSublabel=""
                      width={200}
                      className="h-full w-full"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="font-serif text-lg leading-tight text-ink hover:text-ink-soft"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-line"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          {item.colorName}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.colorName)}
                        className="text-ink-muted hover:text-ink"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-line bg-cream-100">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.colorName, item.quantity - 1)}
                          className="px-2.5 py-1 text-ink hover:bg-cream-200"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.colorName, item.quantity + 1)}
                          className="px-2.5 py-1 text-ink hover:bg-cream-200"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-serif text-lg text-ink">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Soft Upsell */}
              {upsell && (
                <div className="mt-6 border border-line bg-lavender-50 p-3.5">
                  <p className="label-tracked text-ink-soft mb-2.5">Complete Your Dream</p>
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden bg-cream-200">
                      <SmartImage
                        src={upsell.images[0]}
                        alt={upsell.name}
                        placeholderLabel=""
                        placeholderSublabel=""
                        width={160}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-base text-ink truncate">{upsell.name}</p>
                      <p className="text-xs text-ink-muted">{formatINR(upsell.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(upsell, undefined, undefined, 1, false)}
                      className="border border-ink px-3 py-1.5 label-tracked text-ink hover:bg-ink hover:text-cream-50 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-line bg-cream-50 px-6 py-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="label-tracked text-ink-soft">Subtotal</span>
              <span className="font-serif text-2xl text-ink">{formatINR(subtotal)}</span>
            </div>
            <p className="text-xs text-ink-muted">
              Shipping calculated at checkout. Pay via Scan UPI QR or Cash on Delivery.
            </p>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="block w-full border border-ink bg-ink py-3 text-center label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
