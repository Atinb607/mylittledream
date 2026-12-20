import { Plus, Trash2 } from 'lucide-react';
import type { AboutContent, HomeContent } from '../../types/store';
import { AdminField, AdminImageField } from './AdminInputs';

interface ContentTabProps {
  home: HomeContent;
  about: AboutContent;
  onHomeChange: (next: HomeContent) => void;
  onAboutChange: (next: AboutContent) => void;
}

export function ContentTab({ home, about, onHomeChange, onAboutChange }: ContentTabProps) {
  return (
    <div className="space-y-8">
      {/* HERO */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          Home Page — Hero Section
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="Eyebrow"
            value={home.heroEyebrow}
            onChange={(heroEyebrow) => onHomeChange({ ...home, heroEyebrow })}
          />
          <AdminField
            label="Price Summary Line"
            value={home.heroPriceLine}
            onChange={(heroPriceLine) => onHomeChange({ ...home, heroPriceLine })}
          />
          <AdminField
            label="Title Line 1"
            value={home.heroTitle}
            onChange={(heroTitle) => onHomeChange({ ...home, heroTitle })}
          />
          <AdminField
            label="Title Line 2 (Italic)"
            value={home.heroTitleItalic}
            onChange={(heroTitleItalic) => onHomeChange({ ...home, heroTitleItalic })}
          />
          <AdminField
            label="Primary Button Text"
            value={home.heroPrimaryCta}
            onChange={(heroPrimaryCta) => onHomeChange({ ...home, heroPrimaryCta })}
          />
          <AdminField
            label="Secondary Button Text"
            value={home.heroSecondaryCta}
            onChange={(heroSecondaryCta) => onHomeChange({ ...home, heroSecondaryCta })}
          />
        </div>
        <AdminField
          label="Hero Subtitle"
          multiline
          rows={2}
          value={home.heroSubtitle}
          onChange={(heroSubtitle) => onHomeChange({ ...home, heroSubtitle })}
        />
        <AdminImageField
          label="Hero Image (Cloudinary URL)"
          value={home.heroImageUrl}
          onChange={(heroImageUrl) => onHomeChange({ ...home, heroImageUrl })}
        />
      </section>

      {/* SECTION HEADINGS & SPOTLIGHT */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          Home Page — Sections, Spotlight &amp; Statement
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="Categories Section Title"
            value={home.categorySectionTitle}
            onChange={(categorySectionTitle) => onHomeChange({ ...home, categorySectionTitle })}
          />
          <AdminField
            label="Shop Grid Section Title"
            value={home.shopSectionTitle}
            onChange={(shopSectionTitle) => onHomeChange({ ...home, shopSectionTitle })}
          />
          <AdminField
            label="Craft Spotlight Title"
            value={home.spotlightTitle}
            onChange={(spotlightTitle) => onHomeChange({ ...home, spotlightTitle })}
          />
          <AdminField
            label="Spotlight Product Slug"
            value={home.spotlightProductSlug}
            onChange={(spotlightProductSlug) => onHomeChange({ ...home, spotlightProductSlug })}
          />
        </div>
        <AdminField
          label="Craft Spotlight Description"
          multiline
          rows={2}
          value={home.spotlightDescription}
          onChange={(spotlightDescription) => onHomeChange({ ...home, spotlightDescription })}
        />
        <AdminImageField
          label="Craft Spotlight Image (Cloudinary URL)"
          value={home.spotlightImageUrl}
          onChange={(spotlightImageUrl) => onHomeChange({ ...home, spotlightImageUrl })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-line">
          <AdminField
            label="Brand Statement Heading"
            value={home.statementTitle}
            onChange={(statementTitle) => onHomeChange({ ...home, statementTitle })}
          />
          <AdminField
            label="Order CTA Title"
            value={home.orderCtaTitle}
            onChange={(orderCtaTitle) => onHomeChange({ ...home, orderCtaTitle })}
          />
        </div>
        <AdminField
          label="Brand Statement Body"
          multiline
          rows={2}
          value={home.statementBody}
          onChange={(statementBody) => onHomeChange({ ...home, statementBody })}
        />
      </section>

      {/* REVIEWS */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-2">
          <h3 className="font-serif text-2xl text-ink">Customer Reviews</h3>
          <button
            type="button"
            onClick={() =>
              onHomeChange({
                ...home,
                reviews: [
                  ...home.reviews,
                  {
                    id: `rev-${Date.now()}`,
                    author: 'Customer Name',
                    city: 'City',
                    productName: 'Product Name',
                    rating: 5,
                    text: 'Write customer review here.',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 border border-line px-3 py-1.5 text-xs hover:border-ink"
          >
            <Plus className="h-3 w-3" /> Add Review
          </button>
        </div>
        <div className="space-y-4">
          {home.reviews.map((rev, idx) => (
            <div key={rev.id} className="border border-line bg-cream-100/60 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={rev.author}
                  onChange={(e) => {
                    const next = [...home.reviews];
                    next[idx] = { ...rev, author: e.target.value };
                    onHomeChange({ ...home, reviews: next });
                  }}
                  placeholder="Author"
                  className="border border-line bg-cream-50 px-3 py-1.5 text-xs"
                />
                <input
                  value={rev.city}
                  onChange={(e) => {
                    const next = [...home.reviews];
                    next[idx] = { ...rev, city: e.target.value };
                    onHomeChange({ ...home, reviews: next });
                  }}
                  placeholder="City"
                  className="border border-line bg-cream-50 px-3 py-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    value={rev.productName}
                    onChange={(e) => {
                      const next = [...home.reviews];
                      next[idx] = { ...rev, productName: e.target.value };
                      onHomeChange({ ...home, reviews: next });
                    }}
                    placeholder="Product"
                    className="flex-1 border border-line bg-cream-50 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onHomeChange({
                        ...home,
                        reviews: home.reviews.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-ink-muted hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={rev.text}
                onChange={(e) => {
                  const next = [...home.reviews];
                  next[idx] = { ...rev, text: e.target.value };
                  onHomeChange({ ...home, reviews: next });
                }}
                className="w-full border border-line bg-cream-50 px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      {/* FAQS */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-2">
          <h3 className="font-serif text-2xl text-ink">Frequently Asked Questions</h3>
          <button
            type="button"
            onClick={() =>
              onHomeChange({
                ...home,
                faqs: [
                  ...home.faqs,
                  { id: `faq-${Date.now()}`, question: 'New question?', answer: 'Answer here.' },
                ],
              })
            }
            className="inline-flex items-center gap-1 border border-line px-3 py-1.5 text-xs hover:border-ink"
          >
            <Plus className="h-3 w-3" /> Add FAQ
          </button>
        </div>
        {home.faqs.map((faq, idx) => (
          <div key={faq.id} className="border border-line bg-cream-100/60 p-4 space-y-2">
            <div className="flex gap-2">
              <input
                value={faq.question}
                onChange={(e) => {
                  const next = [...home.faqs];
                  next[idx] = { ...faq, question: e.target.value };
                  onHomeChange({ ...home, faqs: next });
                }}
                className="flex-1 border border-line bg-cream-50 px-3 py-1.5 text-xs font-medium"
              />
              <button
                type="button"
                onClick={() =>
                  onHomeChange({ ...home, faqs: home.faqs.filter((_, i) => i !== idx) })
                }
                className="p-1.5 text-ink-muted hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              value={faq.answer}
              onChange={(e) => {
                const next = [...home.faqs];
                next[idx] = { ...faq, answer: e.target.value };
                onHomeChange({ ...home, faqs: next });
              }}
              className="w-full border border-line bg-cream-50 px-3 py-1.5 text-xs"
            />
          </div>
        ))}
      </section>

      {/* INSTAGRAM GRID */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          Studio Instagram Grid (6 Slots)
        </h3>
        <AdminField
          label="Section Title"
          value={home.socialTitle}
          onChange={(socialTitle) => onHomeChange({ ...home, socialTitle })}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {home.socialPosts.map((post, idx) => (
            <div key={post.id} className="border border-line bg-cream-100/50 p-3 space-y-2">
              <AdminField
                label={`Caption ${idx + 1}`}
                value={post.caption}
                onChange={(caption) => {
                  const next = [...home.socialPosts];
                  next[idx] = { ...post, caption };
                  onHomeChange({ ...home, socialPosts: next });
                }}
              />
              <AdminImageField
                label={`Photo ${idx + 1}`}
                value={post.imageUrl}
                onChange={(imageUrl) => {
                  const next = [...home.socialPosts];
                  next[idx] = { ...post, imageUrl };
                  onHomeChange({ ...home, socialPosts: next });
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT PAGE */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          About Us Page Content &amp; Images
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="About Title"
            value={about.title}
            onChange={(title) => onAboutChange({ ...about, title })}
          />
          <AdminField
            label="About Title Italic"
            value={about.titleItalic}
            onChange={(titleItalic) => onAboutChange({ ...about, titleItalic })}
          />
        </div>
        <AdminField
          label="Lead Intro"
          multiline
          rows={2}
          value={about.lead}
          onChange={(lead) => onAboutChange({ ...about, lead })}
        />
        <AdminField
          label="Story Paragraphs (separate with blank line)"
          multiline
          rows={6}
          value={about.storyParagraphs.join('\n\n')}
          onChange={(v) =>
            onAboutChange({
              ...about,
              storyParagraphs: v
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean),
            })
          }
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminImageField
            label="About Hero Image"
            value={about.heroImageUrl}
            onChange={(heroImageUrl) => onAboutChange({ ...about, heroImageUrl })}
          />
          <AdminImageField
            label="About Secondary Studio Image"
            value={about.secondaryImageUrl}
            onChange={(secondaryImageUrl) => onAboutChange({ ...about, secondaryImageUrl })}
          />
        </div>
      </section>
    </div>
  );
}
