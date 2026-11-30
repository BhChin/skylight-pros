import ReactDOM from 'react-dom';
import { DESKTOP, getImage, imageSrc, MOBILE } from './Picture';

type PreloadFn = (href: string, opts: Record<string, string>) => void;

/** Emits <link rel="preload" as="image" imagesrcset…> in <head> for the LCP image (AVIF set). */
/** `mobileName`: art-directed variant for <768px (see Picture); each preload then gets a media query */
export function PreloadImage({ name, sizes = '100vw', mobileName }: { name: string; sizes?: string; mobileName?: string }) {
  const preload = (ReactDOM as unknown as { preload?: PreloadFn }).preload;
  const one = (n: string, media?: string) => {
    const img = getImage(n);
    const srcset = img.widths.map((w) => `${imageSrc(n, w, 'avif')} ${w}w`).join(', ');
    preload?.(imageSrc(n, img.widths[0], 'avif'), { as: 'image', imageSrcSet: srcset, imageSizes: sizes, type: 'image/avif', fetchPriority: 'high', ...(media ? { media } : {}) });
  };
  if (mobileName) {
    one(mobileName, MOBILE);
    one(name, DESKTOP);
  } else one(name);
  return null;
}
