import React from 'react';
import { getOptimizedImageUrl, isValidImageUrl } from '../../lib/cloudinary';

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  type?: string;
}

export function AdminField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 3,
  hint,
  type = 'text',
}: FieldProps) {
  return (
    <div>
      <label className="label-tracked text-ink-soft block mb-1.5">{label}</label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full border border-line bg-cream-50 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full border border-line bg-cream-50 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
        />
      )}
      {hint && <p className="mt-1 text-[11px] text-ink-muted">{hint}</p>}
    </div>
  );
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}

export function AdminImageField({ label, value, onChange, hint }: ImageFieldProps) {
  return (
    <div>
      <label className="label-tracked text-ink-soft block mb-1.5">{label}</label>
      <div className="flex gap-3 items-start">
        <div className="h-14 w-14 shrink-0 overflow-hidden border border-line bg-cream-200 flex items-center justify-center text-[10px] text-ink-muted text-center">
          {isValidImageUrl(value) ? (
            <img
              src={getOptimizedImageUrl(value, { width: 120 })}
              alt="preview"
              className="h-full w-full object-cover"
            />
          ) : (
            'No img'
          )}
        </div>
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://res.cloudinary.com/your-cloud/image/upload/..."
            className="w-full border border-line bg-cream-50 px-3 py-2 text-xs font-mono text-ink focus:border-ink focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-ink-muted">
            {hint || 'Paste Cloudinary URL — auto-optimized with f_auto,q_auto for fast speed.'}
          </p>
        </div>
      </div>
    </div>
  );
}
