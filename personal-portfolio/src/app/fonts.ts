import { Jersey_10, Silkscreen } from 'next/font/google';

/** Buttons and screens. */
export const jersey = Jersey_10({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-jersey',
  fallback: ['monospace'],
  adjustFontFallback: false,
});

/** Painted signs, drawn onto the canvas. */
export const silkscreen = Silkscreen({
  weight: '400',
  subsets: ['latin'],
  fallback: ['monospace'],
  adjustFontFallback: false,
});
