import { Plus, Trash2 } from 'lucide-react';
import type { Category } from '../../types/store';
import { AdminField, AdminImageField } from './AdminInputs';

interface CategoriesTabProps {
  categories: Category[];
  onChange: (next: Category[]) => void;
}

export function CategoriesTab({ categories, onChange }: CategoriesTabProps) {
  const addCategory = () => {
    const n = categories.length + 1;
    onChange([
      ...categories,
      {
        id: `category${n}`,
        slug: `category${n}`,
        name: `Category ${n}`,
        tagline: 'Describe this collection',
        description: 'Add a short collection introduction here.',
        imageUrl: '',
        pastelBg: '#F7EFD4',
        orderIndex: categories.length,
      },
    ]);
  };

  const updateCat = (idx: number, patch: Partial<Category>) => {
    onChange(categories.map((cat, i) => (i === idx ? { ...cat, ...patch } : cat)));
  };

  const deleteCat = (idx: number) => {
    if (categories.length <= 1) return;
    onChange(categories.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          Rename categories (`category1`, `category2`, …), pick pastel tints, and add Cloudinary cover images.
        </p>
        <button
          type="button"
          onClick={addCategory}
          className="inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {categories.map((cat, idx) => (
          <div key={cat.id} className="border border-line bg-cream-50 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-mono text-xs text-ink-muted">ID: {cat.id}</span>
              <button
                type="button"
                onClick={() => deleteCat(idx)}
                className="text-ink-muted hover:text-red-700"
                title="Delete category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <AdminField
                label="Display Name"
                value={cat.name}
                onChange={(name) => updateCat(idx, { name })}
              />
              <AdminField
                label="URL Slug"
                value={cat.slug}
                onChange={(slug) =>
                  updateCat(idx, { slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, '-') })
                }
              />
            </div>
            <AdminField
              label="Tagline"
              value={cat.tagline}
              onChange={(tagline) => updateCat(idx, { tagline })}
            />
            <AdminField
              label="Description"
              multiline
              rows={2}
              value={cat.description}
              onChange={(description) => updateCat(idx, { description })}
            />
            <div className="flex items-center gap-3">
              <label className="label-tracked text-ink-soft">Pastel Card Background</label>
              <input
                type="color"
                value={cat.pastelBg}
                onChange={(e) => updateCat(idx, { pastelBg: e.target.value })}
                className="h-8 w-10 border border-line bg-cream-50 cursor-pointer"
              />
              <span className="font-mono text-xs text-ink-muted">{cat.pastelBg}</span>
            </div>
            <AdminImageField
              label="Category Cover Image"
              value={cat.imageUrl}
              onChange={(imageUrl) => updateCat(idx, { imageUrl })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
