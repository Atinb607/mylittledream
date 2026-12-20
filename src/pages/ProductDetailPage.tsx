import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Minus, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/storage';
import { SmartImage } from '../components/SmartImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { store } = useStore();
  const { addToCart } = useCart();

  const product = store.products.find((p) => p.slug === slug);
  const category = store.categories.find((c) => c.id === product?.categoryId);

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    setSelectedColorIdx(0);
    setSelectedImageIdx(0);
    setQuantity(1);
  }, [slug]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list: string[] = [];
    const colorImg = product.colors[selectedColorIdx]?.imageUrl;
    if (colorImg) list.push(colorImg);
    product.images.forEach((img) => {
      if (img && !list.includes(img)) list.push(img);
    });
    return list;
  }, [product, selectedColorIdx]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-ink">Product not found</h1>
        <p className="mt-3 text-sm text-ink-muted">This piece may have been moved or renamed.</p>
        <Link
          to="/"
          className="mt-6 inline-block border border-ink bg-ink px-6 py-3 label-tracked text-cream-50"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const selectedColor = product.colors[selectedColorIdx] || product.colors[0];
  const currentImage = galleryImages[selectedImageIdx] || '';

  const pairProducts = store.products.filter(
    (p) => product.pairWithIds.includes(p.id) && p.id !== product.id
  );
  const relatedProducts = store.products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const handleAddToBag = () => {
    addToCart(product, selectedColor?.name, selectedColor?.hex, quantity, true);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedColor?.name, selectedColor?.hex, quantity, false);
    navigate('/checkout');
  };

  const whatsappText = encodeURIComponent(
    `Hello ${store.settings.brandName}! I have a question about "${product.name}" (${
      selectedColor?.name || 'Default'
    }) on mylittledream.in.`
  );

  return (
    <div className="bg-cream-100 pb-20 lg:pb-0">
      {/* Breadcrumb */}
      <div className="border-b border-line bg-cream-50">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav className="label-tracked text-ink-muted flex flex-wrap items-center gap-1.5">
            <Link to="/" className="hover:text-ink">
              Home
            </Link>
            <span>/</span>
            {category && (
              <>
                <Link to={`/category/${category.slug}`} className="hover:text-ink">
                  {category.name}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-ink">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main PDP Split */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div className="relative border border-line bg-cream-50 p-2.5">
              <SmartImage
                src={currentImage}
                alt={product.name}
                aspectClass="aspect-[4/5]"
                bgColor={category?.pastelBg || '#F7EFD4'}
                placeholderLabel={product.name}
                placeholderSublabel="Gallery Slot · Add Cloudinary URLs in Admin"
                width={1000}
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImageIdx((i) => (i - 1 + galleryImages.length) % galleryImages.length)
                    }
                    className="absolute left-5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center bg-cream-50/90 border border-line text-ink hover:border-ink"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedImageIdx((i) => (i + 1) % galleryImages.length)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center bg-cream-50/90 border border-line text-ink hover:border-ink"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
              {(product.badge || product.isBestseller) && (
                <span className="absolute left-5 top-5 bg-cream-50/95 px-2.5 py-1 label-tracked text-ink border border-line">
                  {product.badge || 'BESTSELLER'}
                </span>
              )}
            </div>

            {/* Thumbnail Strip (4 slots reserved even before upload) */}
            <div className="mt-3 grid grid-cols-4 gap-3">
              {(galleryImages.length > 0 ? galleryImages : ['', '', '', '']).slice(0, 4).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`border p-1 bg-cream-50 transition-colors ${
                    selectedImageIdx === idx ? 'border-ink' : 'border-line hover:border-ink-soft'
                  }`}
                >
                  <SmartImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    aspectClass="aspect-square"
                    bgColor="#F7EFD4"
                    placeholderLabel={`0${idx + 1}`}
                    placeholderSublabel=""
                    width={240}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-6">
            <span className="label-tracked text-ink-muted">{category?.name || product.categoryId}</span>
            <h1 className="mt-2 font-serif text-4xl leading-tight text-ink sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-serif text-3xl text-ink">{formatINR(product.price)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-base text-ink-muted line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs text-ink-muted">Inclusive of taxes</span>
            </div>

            {/* Trust Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {product.trustPills.map((pill, idx) => (
                <span
                  key={idx}
                  className="border border-line bg-cream-50 px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-ink-soft"
                >
                  {pill}
                </span>
              ))}
            </div>

            <blockquote className="mt-6 border-l-2 border-line pl-4 font-serif text-xl italic leading-relaxed text-ink-soft">
              {product.quoteDescription}
            </blockquote>

            <p className="mt-4 text-xs leading-relaxed text-ink-muted bg-cream-200/70 border border-line/80 p-3">
              {product.disclaimerNote}
            </p>

            {/* Color Selector */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <p className="label-tracked text-ink-soft">
                  Colour — <span className="text-ink">{selectedColor?.name}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.colors.map((color, idx) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => {
                        setSelectedColorIdx(idx);
                        setSelectedImageIdx(0);
                      }}
                      className={`inline-flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${
                        idx === selectedColorIdx
                          ? 'border-ink bg-cream-50 text-ink'
                          : 'border-line bg-cream-100 text-ink-soft hover:border-ink-soft'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-ink/20"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <div className="inline-flex h-12 items-center justify-between border border-line bg-cream-50 sm:w-32">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-full w-10 items-center justify-center text-ink hover:bg-cream-200"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-full w-10 items-center justify-center text-ink hover:bg-cream-200"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                disabled={!product.inStock}
                className="h-12 flex-1 border border-ink bg-cream-50 label-tracked text-ink hover:bg-cream-200 disabled:opacity-50 transition-colors"
              >
                {product.inStock ? 'Add to Bag' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="h-12 flex-1 border border-ink bg-ink label-tracked text-cream-50 hover:bg-transparent hover:text-ink disabled:opacity-50 transition-colors"
              >
                Buy Now
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span>{product.craftHours}</span>
              <span>{product.deliveryNote}</span>
            </div>

            <a
              href={`https://wa.me/${store.settings.whatsappNumber}?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-ink-soft"
            >
              <MessageCircle className="h-4 w-4" />
              Ask about custom colours on WhatsApp
            </a>

            {/* Hairline Specs List */}
            <div className="mt-8 border-t border-line divide-y divide-line">
              {product.specs.map((spec, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                  <span className="label-tracked text-ink-muted self-center">{spec.label}</span>
                  <span className="col-span-2 text-ink-soft">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Craft Timeline */}
      <section className="border-y border-line bg-sage-50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {store.home.processSteps.map((step) => (
              <div key={step.number} className="border border-line bg-cream-50 p-6">
                <span className="font-serif text-3xl italic text-ink-muted">{step.number}</span>
                <h3 className="mt-2 font-serif text-2xl text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pair It With */}
      {pairProducts.length > 0 && (
        <section className="border-b border-line bg-lavender-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">Pair it with</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pairProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* You May Also Like */}
      <section className="border-b border-line bg-cream-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-4xl text-ink">You may also like</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-cream-50 py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-3xl text-ink">{store.home.faqTitle}</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {store.home.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-serif text-xl text-ink">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-ink-muted transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <p className="mt-2.5 text-sm text-ink-soft">{faq.answer}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sticky Mobile Bottom Buy Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream-100/95 p-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-serif text-lg truncate text-ink">{product.name}</p>
            <p className="text-xs text-ink-muted">{formatINR(product.price)}</p>
          </div>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!product.inStock}
            className="shrink-0 border border-ink bg-ink px-5 py-2.5 label-tracked text-cream-50"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
