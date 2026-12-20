import { Image as ImageIcon } from 'lucide-react';
import { getOptimizedImageUrl, isValidImageUrl } from '../lib/cloudinary';

interface SmartImageProps {
  src?: string;
  alt: string;
  placeholderLabel?: string;
  placeholderSublabel?: string;
  width?: number;
  className?: string;
  bgColor?: string;
  aspectClass?: string;
}

/**
 * Renders a Cloudinary-optimized image when a valid URL is provided,
 * otherwise displays an elegant minimal pastel placeholder frame reserving
 * the exact image slot until Cloudinary images are added via Admin Panel.
 */
export function SmartImage({
  src,
  alt,
  placeholderLabel = 'Image Slot',
  placeholderSublabel = 'Add via Admin · Cloudinary',
  width = 800,
  className = '',
  bgColor,
  aspectClass = '',
}: SmartImageProps) {
  if (isValidImageUrl(src)) {
    return (
      <div className={`overflow-hidden ${aspectClass} ${className}`} style={bgColor ? { backgroundColor: bgColor } : undefined}>
        <img
          src={getOptimizedImageUrl(src, { width })}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center border border-dashed border-line/90 px-4 text-center ${aspectClass} ${className}`}
      style={{ backgroundColor: bgColor || '#F7EFD4' }}
      aria-label={alt}
    >
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-cream-50/80 text-ink-muted">
        <ImageIcon className="h-4 w-4 stroke-[1.5]" />
      </div>
      <span className="label-tracked text-ink-soft">{placeholderLabel}</span>
      {placeholderSublabel && (
        <span className="mt-1 text-[11px] text-ink-muted">{placeholderSublabel}</span>
      )}
    </div>
  );
}
