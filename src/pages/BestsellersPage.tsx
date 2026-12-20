import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function BestsellersPage() {
  const { store } = useStore();
  const bestsellers = store.products
    .filter((p) => p.isBestseller)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="bg-cream-100">
      <section className="border-b border-line bg-blush-50 py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <nav className="label-tracked text-ink-muted">
            <Link to="/" className="hover:text-ink">
              Home
            </Link>{' '}
            / <span className="text-ink">Bestsellers</span>
          </nav>
          <h1 className="mt-4 font-serif text-5xl text-ink sm:text-6xl">
            Most-loved <span className="italic text-ink-soft">little dreams</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
            Our most requested handmade crochet pieces across India. Every item can be confirmed via
            Scan UPI QR or Cash on Delivery.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {bestsellers.length === 0 && (
          <div className="border border-dashed border-line bg-cream-50 p-12 text-center">
            <p className="font-serif text-2xl text-ink">No bestsellers marked yet.</p>
            <p className="mt-2 text-sm text-ink-muted">
              Mark any product as a Bestseller inside the Admin Panel.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
