import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { getOptimizedImageUrl, isValidImageUrl } from '../lib/cloudinary';

export function Header() {
  const { store } = useStore();
  const { totalItems, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `label-tracked transition-colors ${isActive ? 'text-ink underline underline-offset-8 decoration-1' : 'text-ink-soft hover:text-ink'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream-100/95 backdrop-blur-md">
      {store.settings.announcementText && (
        <div className="bg-blush-100 border-b border-line/70 px-4 py-1.5 text-center">
          <p className="text-[11px] uppercase tracking-[0.16em] text-ink">
            {store.settings.announcementText}
          </p>
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex h-10 w-10 items-center justify-center text-ink lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5 stroke-[1.5]" />
        </button>

        {/* Brand Logo Slot */}
        <Link to="/" className="flex items-center gap-2.5 group">
          {isValidImageUrl(store.settings.logoUrl) ? (
            <img
              src={getOptimizedImageUrl(store.settings.logoUrl, { width: 200 })}
              alt={store.settings.brandName}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-ink-muted/70 bg-cream-200 font-serif text-sm tracking-wider text-ink">
              {store.settings.logoPlaceholderText || 'MLD'}
            </div>
          )}
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl tracking-[0.04em] text-ink">
              {store.settings.brandName}
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.22em] text-ink-muted mt-0.5">
              Crochet Atelier
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/bestsellers" className={navLinkClass}>
            Bestsellers
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/track-order"
            className="hidden sm:inline-flex items-center gap-1 label-tracked text-ink-soft hover:text-ink transition-colors"
          >
            Track Order
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 py-1.5 px-3 border border-ink/20 hover:border-ink bg-cream-50 transition-colors"
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
            <span className="label-tracked hidden sm:inline">Bag</span>
            <span
              className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-medium ${
                totalItems > 0 ? 'bg-ink text-cream-50' : 'bg-cream-200 text-ink-soft'
              }`}
            >
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer — portaled to body so backdrop-blur on header doesn't clip fixed inset-0 */}
      {menuOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]"
              onClick={() => setMenuOpen(false)}
            />
            <div
              data-lenis-prevent
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-cream-100 border-r border-line p-6 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line pb-4">
                <span className="font-serif text-2xl">{store.settings.brandName}</span>
                <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-5">
                <Link to="/" onClick={() => setMenuOpen(false)} className="label-tracked text-ink">
                  Home
                </Link>
                <Link to="/bestsellers" onClick={() => setMenuOpen(false)} className="label-tracked text-ink">
                  Bestsellers
                </Link>
                <Link to="/about" onClick={() => setMenuOpen(false)} className="label-tracked text-ink">
                  About Us
                </Link>
                <div className="border-t border-line pt-4 flex flex-col gap-4">
                  <Link to="/track-order" onClick={() => setMenuOpen(false)} className="label-tracked text-ink">
                    Track Order
                  </Link>
                </div>
              </nav>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
