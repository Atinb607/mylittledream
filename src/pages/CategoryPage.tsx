import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { store } = useStore();
  const [sortBy, setSortBy] = useState<'featured' | 'low' | 'high'>('featured');

  const category = store.categories.find((c) => c.slug === slug || c.id === slug);

  const products = useMemo(() => {
    if (!category) return [];
    const list = store.products.filter((p) => p.categoryId === category.id);
    if (sortBy === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'high') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => a.orderIndex - b.orderIndex);
  }, [category, store.products, sortBy]);

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-ink">Category not found</h1>
        <p className="mt-3 text-sm text-ink-muted">Explore our collections from the homepage.</p>
        <Link
          to="/"
          className="mt-6 inline-block border border-ink bg-ink px-6 py-3 label-tracked text-cream-50"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream-100">
      <section
        className="border-b border-line py-14 md:py-20"
        style={{ backgroundColor: category.pastelBg || '#F7EFD4' }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <nav className="label-tracked text-ink-muted">
              <Link to="/" className="hover:text-ink">
                Home
              </Link>{' '}
              / <span className="text-ink">{category.name}</span>
            </nav>
            <h1 className="mt-4 font-serif text-5xl text-ink sm:text-6xl">{category.name}</h1>
            <p className="mt-3 font-serif text-2xl italic text-ink-soft">{category.tagline}</p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
              {category.description}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-line bg-cream-50 p-2.5 max-w-sm lg:ml-auto">
              <SmartImage
                src={category.imageUrl}
                alt={category.name}
                aspectClass="aspect-[4/3]"
                placeholderLabel={category.name}
                placeholderSublabel="Category Cover · Cloudinary"
                width={700}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <p className="label-tracked text-ink-muted">
            {products.length} {products.length === 1 ? 'Piece' : 'Pieces'}
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="label-tracked text-ink-muted">
              Sort:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'low' | 'high')}
              className="border border-line bg-cream-50 px-3 py-1.5 text-xs text-ink focus:border-ink focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="mt-10 border border-dashed border-line bg-cream-50 p-12 text-center">
            <p className="font-serif text-2xl text-ink">No pieces added to {category.name} yet.</p>
            <p className="mt-2 text-sm text-ink-muted">Add products and assign them here from Admin Panel.</p>
          </div>
        )}
      </section>
    </div>
  );
}
