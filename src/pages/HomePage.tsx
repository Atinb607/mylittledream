import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Instagram, Sparkles, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { useSmoothScroll } from '../components/SmoothScroll';
import { formatINR } from '../lib/storage';

export function HomePage() {
  const { store } = useStore();
  const { scrollTo } = useSmoothScroll();
  const { home, settings, categories, products } = store;

  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [openFaq, setOpenFaq] = useState<string | null>(home.faqs[0]?.id || null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.orderIndex - b.orderIndex),
    [categories]
  );

  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => a.orderIndex - b.orderIndex),
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'ALL') return sortedProducts;
    if (activeFilter === 'BESTSELLERS') return sortedProducts.filter((p) => p.isBestseller);
    return sortedProducts.filter((p) => p.categoryId === activeFilter);
  }, [activeFilter, sortedProducts]);

  const uncategorizedProducts = useMemo(() => {
    const knownIds = new Set(sortedCategories.map((c) => c.id));
    return sortedProducts.filter((p) => !knownIds.has(p.categoryId));
  }, [sortedCategories, sortedProducts]);

  const handleJumpToShop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollTo('#shop', { offset: -96, duration: 1.1 });
  };

  const handleJumpToCategory = (categoryId: string) => {
    if (activeFilter !== 'ALL') {
      setActiveFilter('ALL');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollTo(`#category-${categoryId}`, { offset: -104, duration: 1.1 });
        });
      });
      return;
    }
    scrollTo(`#category-${categoryId}`, { offset: -104, duration: 1.1 });
  };

  const bestsellerCount = sortedProducts.filter((p) => p.isBestseller).length;

  return (
    <div className="bg-cream-100">
      {/* 1. Editorial Pastel Hero */}
      <section className="relative border-b border-line bg-cream-100 overflow-hidden">
        {/* Soft decorative pastel wash */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blush-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-sage-100/70 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="lg:col-span-6">
            <span className="label-tracked text-ink-muted">{home.heroEyebrow}</span>
            <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.05] text-ink sm:text-6xl lg:text-[68px]">
              {home.heroTitle}
              <br />
              <span className="italic text-ink-soft">{home.heroTitleItalic}</span>
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft">
              {home.heroSubtitle}
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-ink-soft" />
              <span>{home.heroPriceLine}</span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#shop"
                onClick={handleJumpToShop}
                className="inline-flex items-center gap-2 border border-ink bg-ink px-7 py-3.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
              >
                {home.heroPrimaryCta}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <Link
                to="/bestsellers"
                className="inline-flex items-center border border-ink/40 bg-cream-50 px-7 py-3.5 label-tracked text-ink hover:border-ink transition-colors"
              >
                {home.heroSecondaryCta}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md lg:max-w-lg">
              <div className="absolute -bottom-3 -right-3 h-full w-full border border-line bg-blush-50" />
              <div className="relative border border-line bg-cream-50 p-3">
                <SmartImage
                  src={home.heroImageUrl}
                  alt={settings.brandName}
                  aspectClass="aspect-[4/5]"
                  bgColor="#F7EFD4"
                  placeholderLabel="Hero Image Space"
                  placeholderSublabel={home.heroImageCaption || 'Upload to Cloudinary & paste in Admin'}
                  width={1000}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Offer Band */}
      <section className="border-b border-line bg-cream-200">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-3.5 text-center sm:flex-row sm:px-6 lg:px-8">
          <p className="label-tracked text-ink">{settings.offerBannerTitle}</p>
          <span className="hidden sm:inline text-ink-muted">✦</span>
          <p className="text-xs text-ink-soft">{settings.offerBannerSubtitle}</p>
        </div>
      </section>

      {/* 3. Category Finder */}
      <section className="border-b border-line bg-cream-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="label-tracked text-ink-muted">{home.categorySectionEyebrow}</span>
              <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
                {home.categorySectionTitle}
              </h2>
            </div>
            <Link
              to="/bestsellers"
              className="inline-flex items-center gap-1.5 label-tracked text-ink underline underline-offset-8 decoration-1 hover:text-ink-soft"
            >
              View Bestsellers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sortedCategories.map((cat) => {
              const count = sortedProducts.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleJumpToCategory(cat.id)}
                  className="group flex flex-col border border-line bg-cream-100 text-left hover:border-ink transition-colors"
                >
                  <div className="relative overflow-hidden w-full">
                    <SmartImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      aspectClass="aspect-[4/5]"
                      bgColor={cat.pastelBg}
                      placeholderLabel={cat.name}
                      placeholderSublabel="Category Photo · Cloudinary"
                      width={600}
                      className="group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span className="absolute bottom-3 left-3 bg-cream-50/95 border border-line px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-ink">
                      {count} {count === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif text-2xl text-ink">{cat.name}</h3>
                    <p className="mt-1 text-xs text-ink-muted">{cat.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Main Product Grid with Category Filters */}
      <section id="shop" className="border-b border-line bg-cream-100 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="label-tracked text-ink-muted">{home.shopSectionEyebrow}</span>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              {home.shopSectionTitle}
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`px-4 py-2 label-tracked border transition-colors ${
                activeFilter === 'ALL'
                  ? 'border-ink bg-ink text-cream-50'
                  : 'border-line bg-cream-50 text-ink-soft hover:border-ink hover:text-ink'
              }`}
            >
              All ({sortedProducts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('BESTSELLERS')}
              className={`px-4 py-2 label-tracked border transition-colors ${
                activeFilter === 'BESTSELLERS'
                  ? 'border-ink bg-ink text-cream-50'
                  : 'border-line bg-cream-50 text-ink-soft hover:border-ink hover:text-ink'
              }`}
            >
              Bestsellers ({bestsellerCount})
            </button>
            {sortedCategories.map((cat) => {
              const count = sortedProducts.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 label-tracked border transition-colors ${
                    activeFilter === cat.id
                      ? 'border-ink bg-ink text-cream-50'
                      : 'border-line bg-cream-50 text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full border ${
                      activeFilter === cat.id ? 'border-cream-50/50' : 'border-ink/15'
                    }`}
                    style={{ backgroundColor: cat.pastelBg }}
                  />
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {activeFilter === 'ALL' ? (
            <div className="mt-12 space-y-16">
              {sortedCategories.map((cat) => {
                const catProducts = sortedProducts.filter((p) => p.categoryId === cat.id);
                if (catProducts.length === 0) return null;
                return (
                  <div key={cat.id} id={`category-${cat.id}`} className="scroll-mt-28">
                    <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 rounded-full border border-ink/15"
                            style={{ backgroundColor: cat.pastelBg }}
                          />
                          <h3 className="font-serif text-3xl text-ink sm:text-4xl">{cat.name}</h3>
                          <span className="label-tracked text-ink-muted">
                            ({catProducts.length})
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">{cat.tagline}</p>
                      </div>
                      <Link
                        to={`/category/${cat.slug}`}
                        className="inline-flex items-center gap-1.5 label-tracked text-ink-soft hover:text-ink transition-colors"
                      >
                        View {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                      {catProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                );
              })}

              {uncategorizedProducts.length > 0 && (
                <div id="category-other" className="scroll-mt-28">
                  <div className="border-b border-line pb-4">
                    <h3 className="font-serif text-3xl text-ink">More Pieces</h3>
                  </div>
                  <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {uncategorizedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              )}

              {sortedProducts.length === 0 && (
                <div className="border border-dashed border-line bg-cream-50 p-12 text-center">
                  <p className="font-serif text-2xl text-ink">No products added yet.</p>
                  <p className="mt-2 text-sm text-ink-muted">Add new products from the Admin Panel.</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="mt-12 border border-dashed border-line bg-cream-50 p-12 text-center">
                  <p className="font-serif text-2xl text-ink">No products in this collection yet.</p>
                  <p className="mt-2 text-sm text-ink-muted">Add new products from the Admin Panel.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 5. 4-Item Trust Strip */}
      <section className="border-b border-line bg-sage-50 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {home.trustStrip.map((item, idx) => (
            <div key={idx} className="text-center">
              <p className="font-serif text-xl text-ink">{item.title}</p>
              <p className="mt-1 text-xs text-ink-soft">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Craft Spotlight */}
      <section className="border-b border-line bg-cream-100 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="border border-line bg-cream-50 p-3">
              <SmartImage
                src={home.spotlightImageUrl}
                alt={home.spotlightTitle}
                aspectClass="aspect-[5/4]"
                bgColor="#EAE3F2"
                placeholderLabel="Craft Spotlight Photo"
                placeholderSublabel="Upload process shot via Admin"
                width={900}
              />
            </div>
          </div>
          <div className="lg:col-span-6 lg:pl-8">
            <span className="label-tracked text-ink-muted">{home.spotlightEyebrow}</span>
            <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
              {home.spotlightTitle}
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
              {home.spotlightDescription}
            </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-line pt-6">
              {home.processSteps.map((step) => (
                <div key={step.number}>
                  <span className="font-serif text-2xl italic text-ink-muted">{step.number}</span>
                  <h3 className="mt-1 font-serif text-lg text-ink">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{step.description}</p>
                </div>
              ))}
            </div>
            <Link
              to={`/product/${home.spotlightProductSlug || sortedProducts[0]?.slug || ''}`}
              className="mt-8 inline-flex items-center gap-2 border border-ink px-7 py-3 label-tracked text-ink hover:bg-ink hover:text-cream-50 transition-colors"
            >
              {home.spotlightCta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews */}
      <section className="border-b border-line bg-blush-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="label-tracked text-ink-muted">{home.reviewsEyebrow}</span>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">{home.reviewsTitle}</h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {home.reviews.map((rev) => (
              <article key={rev.id} className="flex flex-col justify-between border border-line bg-cream-50 p-6">
                <div>
                  <div className="flex items-center gap-1 text-ink">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 font-serif text-xl italic leading-relaxed text-ink">
                    “{rev.text}”
                  </p>
                </div>
                <div className="mt-6 border-t border-line pt-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-ink">
                    {rev.author} · {rev.city}
                  </span>
                  <span className="text-[11px] text-ink-muted">{rev.productName}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Brand Statement + Stats */}
      <section className="border-b border-line bg-cream-100 py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="label-tracked text-ink-muted">{home.statementEyebrow}</span>
          <h2 className="mt-4 font-serif text-4xl leading-tight text-ink sm:text-5xl">
            {home.statementTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
            {home.statementBody}
          </p>
          <Link
            to="/about"
            className="mt-8 inline-flex items-center gap-2 border border-ink bg-cream-50 px-7 py-3 label-tracked text-ink hover:bg-ink hover:text-cream-50 transition-colors"
          >
            {home.statementCta}
          </Link>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-6 border-t border-line px-4 pt-12 sm:grid-cols-4 sm:px-6">
          {home.stats.map((stat, idx) => (
            <div key={idx} className="text-center">
              <p className="font-serif text-3xl text-ink sm:text-4xl">{stat.value}</p>
              <p className="mt-1 label-tracked text-ink-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FAQ Accordion */}
      <section className="border-b border-line bg-cream-50 py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-4xl text-ink">{home.faqTitle}</h2>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {home.faqs.map((faq) => {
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
                  {isOpen && (
                    <p className="mt-3 pr-8 text-sm leading-relaxed text-ink-soft">{faq.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Order CTA Band */}
      <section className="border-b border-line bg-lavender-50 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <span className="label-tracked text-ink-muted">{home.orderCtaEyebrow}</span>
          <h2 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">{home.orderCtaTitle}</h2>
          <p className="mt-3 text-sm text-ink-soft">
            {home.orderCtaSubtitle} Free shipping above {formatINR(settings.freeShippingThreshold)}.
          </p>
          <a
            href="#shop"
            onClick={handleJumpToShop}
            className="mt-7 inline-flex items-center gap-2 border border-ink bg-ink px-8 py-3.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
          >
            {home.orderCtaButton}
          </a>
        </div>
      </section>

      {/* 11. Studio Instagram Grid */}
      <section className="bg-cream-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <h2 className="font-serif text-3xl text-ink">{home.socialTitle}</h2>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 label-tracked text-ink hover:text-ink-soft"
            >
              <Instagram className="h-4 w-4" /> Follow {settings.instagramHandle}
            </a>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {home.socialPosts.map((post) => (
              <a
                key={post.id}
                href={post.link}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden border border-line bg-cream-50"
              >
                <SmartImage
                  src={post.imageUrl}
                  alt={post.caption}
                  aspectClass="aspect-square"
                  placeholderLabel={post.caption}
                  placeholderSublabel="IG Slot"
                  width={360}
                  bgColor="#F7EFD4"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
