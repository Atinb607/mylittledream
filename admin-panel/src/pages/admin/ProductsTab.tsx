import { useState } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import type { Category, Product } from '../../types/store';
import { AdminField, AdminImageField } from './AdminInputs';
import { formatINR, STOREFRONT_URL } from '../../lib/storage';

interface ProductsTabProps {
  products: Product[];
  categories: Category[];
  onChange: (next: Product[]) => void;
}

export function ProductsTab({ products, categories, onChange }: ProductsTabProps) {
  const [selectedId, setSelectedId] = useState<string>(products[0]?.id || '');
  const selected = products.find((p) => p.id === selectedId) || products[0] || null;

  const updateProduct = (updated: Product) => {
    onChange(products.map((p) => (p.id === updated.id ? updated : p)));
  };

  const addProduct = () => {
    const id = `prod-${Date.now()}`;
    const newProd: Product = {
      id,
      slug: `new-crochet-piece-${products.length + 1}`,
      name: `New Crochet Piece ${products.length + 1}`,
      categoryId: categories[0]?.id || 'category1',
      price: 999,
      isBestseller: false,
      isFeatured: true,
      shortDescription: 'Short handmade description.',
      quoteDescription: 'Editorial story description shown on the detailed product page.',
      disclaimerNote: 'Handmade to order. Gentle variations are natural signs of craft.',
      images: [],
      colors: [{ id: `c-${Date.now()}`, name: 'Buttercream', hex: '#F3E5B5' }],
      specs: [
        { label: 'Dimensions', value: 'Add size details' },
        { label: 'Material', value: 'Soft Cotton Yarn' },
        { label: 'Time to Make', value: '6–10 Hours' },
        { label: 'Care', value: 'Gentle hand wash' },
      ],
      trustPills: ['100% Handmade', 'Pan-India Shipping', 'UPI QR & COD'],
      craftHours: '6–10 hours of handwork',
      deliveryNote: 'Dispatched in 4–6 working days across India.',
      pairWithIds: [],
      inStock: true,
      stockNote: 'Available to order',
      orderIndex: products.length,
    };
    onChange([...products, newProd]);
    setSelectedId(id);
  };

  const deleteProduct = (id: string) => {
    const next = products.filter((p) => p.id !== id);
    onChange(next);
    setSelectedId(next[0]?.id || '');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* List */}
      <div className="lg:col-span-4 space-y-3">
        <button
          type="button"
          onClick={addProduct}
          className="w-full inline-flex items-center justify-center gap-2 border border-ink bg-ink py-2.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Add New Product
        </button>

        <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
          {products.map((p) => {
            const cat = categories.find((c) => c.id === p.categoryId);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full border p-3.5 text-left transition-colors ${
                  selected?.id === p.id
                    ? 'border-ink bg-cream-50'
                    : 'border-line bg-cream-100/80 hover:border-ink-soft'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-serif text-lg text-ink truncate">{p.name}</p>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      {cat?.name || p.categoryId} · {formatINR(p.price)}
                    </p>
                  </div>
                  {p.isBestseller && (
                    <span className="shrink-0 bg-blush-100 border border-line px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em]">
                      Best
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor */}
      <div className="lg:col-span-8">
        {selected ? (
          <div className="border border-line bg-cream-50 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <span className="label-tracked text-ink-muted">Editing Product &amp; PDP Details</span>
                <h3 className="font-serif text-3xl text-ink">{selected.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`${STOREFRONT_URL}/product/${selected.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border border-line bg-cream-100 px-3 py-2 text-xs text-ink hover:border-ink"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Preview Page
                </a>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete "${selected.name}"?`)) deleteProduct(selected.id);
                  }}
                  className="border border-line p-2 text-ink-muted hover:text-red-700 hover:border-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Core Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField
                label="Product Name"
                value={selected.name}
                onChange={(name) => updateProduct({ ...selected, name })}
              />
              <AdminField
                label="URL Slug"
                value={selected.slug}
                onChange={(slug) =>
                  updateProduct({
                    ...selected,
                    slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })
                }
              />
              <div>
                <label className="label-tracked text-ink-soft block mb-1.5">Category</label>
                <select
                  value={selected.categoryId}
                  onChange={(e) => updateProduct({ ...selected, categoryId: e.target.value })}
                  className="w-full border border-line bg-cream-50 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.id})
                    </option>
                  ))}
                </select>
              </div>
              <AdminField
                label="Badge (optional)"
                value={selected.badge || ''}
                placeholder="BESTSELLER / NEW / LIMITED"
                onChange={(badge) => updateProduct({ ...selected, badge })}
              />
              <AdminField
                label="Price (₹)"
                type="number"
                value={String(selected.price)}
                onChange={(v) => updateProduct({ ...selected, price: Number(v) || 0 })}
              />
              <AdminField
                label="Compare-at Price (₹, optional)"
                type="number"
                value={selected.compareAtPrice ? String(selected.compareAtPrice) : ''}
                onChange={(v) =>
                  updateProduct({
                    ...selected,
                    compareAtPrice: v ? Number(v) : undefined,
                  })
                }
              />
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-6 border-y border-line py-3.5 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.isBestseller}
                  onChange={(e) => updateProduct({ ...selected, isBestseller: e.target.checked })}
                  className="accent-ink h-4 w-4"
                />
                Show on Bestsellers Page
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.inStock}
                  onChange={(e) => updateProduct({ ...selected, inStock: e.target.checked })}
                  className="accent-ink h-4 w-4"
                />
                In Stock (Allow Ordering)
              </label>
            </div>

            {/* Descriptions */}
            <div className="space-y-4">
              <AdminField
                label="Short Description"
                value={selected.shortDescription}
                onChange={(shortDescription) => updateProduct({ ...selected, shortDescription })}
              />
              <AdminField
                label="Detailed Quote Description (Product Page)"
                multiline
                rows={2}
                value={selected.quoteDescription}
                onChange={(quoteDescription) => updateProduct({ ...selected, quoteDescription })}
              />
              <AdminField
                label="Made-to-Order / Care Disclaimer"
                multiline
                rows={2}
                value={selected.disclaimerNote}
                onChange={(disclaimerNote) => updateProduct({ ...selected, disclaimerNote })}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AdminField
                  label="Craft Hours Label"
                  value={selected.craftHours}
                  onChange={(craftHours) => updateProduct({ ...selected, craftHours })}
                />
                <AdminField
                  label="Delivery Note"
                  value={selected.deliveryNote}
                  onChange={(deliveryNote) => updateProduct({ ...selected, deliveryNote })}
                />
              </div>
              <AdminField
                label="Trust Pills (comma-separated)"
                value={selected.trustPills.join(', ')}
                onChange={(v) =>
                  updateProduct({
                    ...selected,
                    trustPills: v
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            {/* Product Gallery Images (Cloudinary) */}
            <div className="border-t border-line pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="label-tracked text-ink">Gallery Images (Cloudinary URLs)</h4>
                <button
                  type="button"
                  onClick={() => updateProduct({ ...selected, images: [...selected.images, ''] })}
                  className="inline-flex items-center gap-1 border border-line bg-cream-100 px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] hover:border-ink"
                >
                  <Plus className="h-3 w-3" /> Add Image Slot
                </button>
              </div>
              {selected.images.length === 0 && (
                <p className="text-xs text-ink-muted">
                  No images added yet — placeholder frame shows on storefront until you add Cloudinary URLs.
                </p>
              )}
              {selected.images.map((url, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div className="flex-1">
                    <AdminImageField
                      label={`Image ${idx + 1}`}
                      value={url}
                      onChange={(newUrl) => {
                        const nextImgs = [...selected.images];
                        nextImgs[idx] = newUrl;
                        updateProduct({ ...selected, images: nextImgs });
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateProduct({
                        ...selected,
                        images: selected.images.filter((_, i) => i !== idx),
                      })
                    }
                    className="mt-6 p-2 text-ink-muted hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Color Variants */}
            <div className="border-t border-line pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="label-tracked text-ink">Colour Variants</h4>
                <button
                  type="button"
                  onClick={() =>
                    updateProduct({
                      ...selected,
                      colors: [
                        ...selected.colors,
                        { id: `c-${Date.now()}`, name: 'New Shade', hex: '#E8C5C2' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 border border-line bg-cream-100 px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] hover:border-ink"
                >
                  <Plus className="h-3 w-3" /> Add Colour
                </button>
              </div>
              {selected.colors.map((color, idx) => (
                <div
                  key={color.id}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center border border-line bg-cream-100/60 p-3"
                >
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={color.name}
                      onChange={(e) => {
                        const next = [...selected.colors];
                        next[idx] = { ...color, name: e.target.value };
                        updateProduct({ ...selected, colors: next });
                      }}
                      placeholder="Shade name"
                      className="w-full border border-line bg-cream-50 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <input
                      type="color"
                      value={color.hex}
                      onChange={(e) => {
                        const next = [...selected.colors];
                        next[idx] = { ...color, hex: e.target.value };
                        updateProduct({ ...selected, colors: next });
                      }}
                      className="h-8 w-8 cursor-pointer border border-line bg-cream-50"
                    />
                    <span className="font-mono text-[10px] text-ink-muted">{color.hex}</span>
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={color.imageUrl || ''}
                      onChange={(e) => {
                        const next = [...selected.colors];
                        next[idx] = { ...color, imageUrl: e.target.value };
                        updateProduct({ ...selected, colors: next });
                      }}
                      placeholder="Optional Cloudinary image for this colour"
                      className="w-full border border-line bg-cream-50 px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct({
                          ...selected,
                          colors: selected.colors.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-ink-muted hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Product Specs */}
            <div className="border-t border-line pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="label-tracked text-ink">Product Page Specifications</h4>
                <button
                  type="button"
                  onClick={() =>
                    updateProduct({
                      ...selected,
                      specs: [...selected.specs, { label: 'Label', value: 'Value' }],
                    })
                  }
                  className="inline-flex items-center gap-1 border border-line bg-cream-100 px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] hover:border-ink"
                >
                  <Plus className="h-3 w-3" /> Add Spec Row
                </button>
              </div>
              {selected.specs.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) => {
                      const next = [...selected.specs];
                      next[idx] = { ...spec, label: e.target.value };
                      updateProduct({ ...selected, specs: next });
                    }}
                    className="w-1/3 border border-line bg-cream-50 px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => {
                      const next = [...selected.specs];
                      next[idx] = { ...spec, value: e.target.value };
                      updateProduct({ ...selected, specs: next });
                    }}
                    className="flex-1 border border-line bg-cream-50 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateProduct({
                        ...selected,
                        specs: selected.specs.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-ink-muted hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-line bg-cream-50 p-12 text-center text-sm text-ink-muted">
            Add or select a product to edit.
          </div>
        )}
      </div>
    </div>
  );
}
