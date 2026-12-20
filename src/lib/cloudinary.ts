/**
 * Cloudinary URL optimization helper.
 * Automatically injects f_auto,q_auto,w_<width> for Cloudinary URLs so pages
 * load fast without manually resizing images. Non-Cloudinary URLs pass through untouched.
 */
export function getOptimizedImageUrl(
  url: string | undefined | null,
  options: { width?: number; height?: number; crop?: 'fill' | 'fit' | 'limit' } = {}
): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  const isCloudinary = trimmed.includes('res.cloudinary.com') && trimmed.includes('/upload/');
  if (!isCloudinary) return trimmed;

  const transforms: string[] = ['f_auto', 'q_auto'];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) transforms.push(`c_${options.crop}`);

  const marker = '/upload/';
  const index = trimmed.indexOf(marker);
  if (index === -1) return trimmed;

  const before = trimmed.slice(0, index + marker.length);
  const after = trimmed.slice(index + marker.length);

  // Avoid double-inserting transformations if already optimized
  if (after.startsWith('f_auto') || after.startsWith('q_auto')) {
    return trimmed;
  }

  return `${before}${transforms.join(',')}/${after}`;
}

export function isValidImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  );
}
