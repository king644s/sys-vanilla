const HEIGHTS = { sm: 'h-6', md: 'h-10', lg: 'h-16', xl: 'h-24' };

/** SYSlight wordmark image. */
export function logo({ size = 'md', className = '' } = {}) {
  return `<img src="/logo-website.png" alt="SYSlight by Systems Creator" class="${HEIGHTS[size]} w-auto object-contain select-none ${className}">`;
}
