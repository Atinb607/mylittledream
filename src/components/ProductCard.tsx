import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type { Product } from '../types/store';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/storage';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { store } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const selectedColor = product.colors[selectedColorIdx] || product.colors[0];
  const category = store.categories.find((c) => c.id === product.categoryId);
  const activeImage = selectedColor?.imageUrl || product.images[0] || '';

  const handleAdd = () => {
    addToCart(product, selectedColor?.name, selectedColor?.hex, 1, false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col">
      <Link to={`/product/${product.slug}`} className="relative block overflow-hidden editorial-border bg-cream-50">
        <SmartImage
          src={activeImage}
          alt={product.name}
          aspectClass="aspect-[4/5]"
          bgColor={category?.pastelBg || '#F7EFD4'}
          placeholderLabel={product.name}
          placeholderSublabel="Product Photo · Cloudinary"
          width={640}
          className="group-hover:scale-[1.02] transition-transform duration-500"
        />
        {(product.badge || product.isBestseller) && (
          <span className="absolute left-3 top-3 bg-cream-50/95 px-2.5 py-1 label-tracked text-ink border border-line">
            {product.badge || 'BESTSELLER'}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-center">
          <Link
            to={`/category/${category?.slug || product.categoryId}`}
            className="inline-flex items-center gap-1.5 border border-line px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-ink-soft hover:border-ink hover:text-ink transition-colors"
            style={{ backgroundColor: category?.pastelBg || '#F7EFD4' }}
          >
            {category?.name || product.categoryId}
          </Link>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <Link
            to={`/product/${product.slug}`}
            className="font-serif text-[21px] leading-snug text-ink hover:text-ink-soft transition-colors"
          >
            {product.name}
          </Link>
          <div className="flex items-baseline gap-1.5 shrink-0">
            <span className="font-serif text-lg text-ink">{formatINR(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-ink-muted line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        {product.colors.length > 0 && (
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {product.colors.map((color, idx) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Select color ${color.name}`}
                  className={`h-4 w-4 rounded-full border transition-all ${
                    idx === selectedColorIdx
                      ? 'border-ink ring-1 ring-ink ring-offset-2 ring-offset-cream-100'
                      : 'border-line hover:border-ink-soft'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
            <span className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
              {selectedColor?.name}
            </span>
          </div>
        )}

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.inStock}
            className={`w-full py-2.5 label-tracked border transition-colors ${
              !product.inStock
                ? 'border-line bg-cream-200 text-ink-muted cursor-not-allowed'
                : justAdded
                ? 'border-ink bg-sage-100 text-ink'
                : 'border-ink bg-ink text-cream-50 hover:bg-transparent hover:text-ink'
            }`}
          >
            {!product.inStock ? (
              'Out of Stock'
            ) : justAdded ? (
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Added to Bag
              </span>
            ) : (
              'Add to Bag'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
