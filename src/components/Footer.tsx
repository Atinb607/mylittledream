import { Link } from 'react-router-dom';
import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getOptimizedImageUrl, isValidImageUrl } from '../lib/cloudinary';

export function Footer() {
  const { store } = useStore();
  const { settings, categories } = store;

  return (
    <footer className="border-t border-line bg-ink text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              {isValidImageUrl(settings.logoUrl) ? (
                <img
                  src={getOptimizedImageUrl(settings.logoUrl, { width: 160 })}
                  alt={settings.brandName}
                  className="h-10 w-auto object-contain bg-cream-100/90 p-1"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-200/40 font-serif text-sm text-cream-100">
                  {settings.logoPlaceholderText || 'MLD'}
                </div>
              )}
              <span className="font-serif text-3xl text-cream-50">{settings.brandName}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-200/80">
              {settings.footerTagline}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-200/30 text-cream-100 hover:bg-cream-100 hover:text-ink transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-200/30 text-cream-100 hover:bg-cream-100 hover:text-ink transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-200/30 text-cream-100 hover:bg-cream-100 hover:text-ink transition-colors"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="md:col-span-3">
            <h3 className="label-tracked text-cream-300">Shop</h3>
            <ul className="mt-4 space-y-3 text-sm text-cream-200/85">
              <li>
                <Link to="/bestsellers" className="hover:text-cream-50 transition-colors">
                  Bestsellers
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-cream-50 transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand & Support */}
          <div className="md:col-span-4">
            <h3 className="label-tracked text-cream-300">Information</h3>
            <ul className="mt-4 space-y-3 text-sm text-cream-200/85">
              <li>
                <Link to="/about" className="hover:text-cream-50 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-cream-50 transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-cream-50 transition-colors">
                  Checkout (COD &amp; UPI QR)
                </Link>
              </li>
              <li className="text-cream-300/80">
                Shipping all over India · {settings.contactEmail}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-cream-200/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-300/75">
          <p>{settings.footerCopyright}</p>
          <p>mylittledream.in · Handmade in {settings.studioLocation}</p>
        </div>
      </div>
    </footer>
  );
}
