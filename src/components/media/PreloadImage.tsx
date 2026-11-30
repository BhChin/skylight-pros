import ReactDOM from 'react-dom';
import { getImage, imageSrc } from './Picture';

type PreloadFn = (href: string, opts: Record<string, string>) => void;

/** Emits <link rel="preload" as="image" imagesrcset…> in <head> for the LCP image (AVIF set). */
export function PreloadImage({ name, sizes = '100vw' }: { name: string; sizes?: string }) {
  const img = getImage(name);
  const srcset = img.widths.map((w) => `${imageSrc(name, w, 'avif')} ${w}w`).join(', ');
  const preload = (ReactDOM as unknown as { preload?: PreloadFn }).preload;
  preload?.(imageSrc(name, img.widths[0], 'avif'), { as: 'image', imageSrcSet: srcset, imageSizes: sizes, type: 'image/avif', fetchPriority: 'high' });
  return null;
}
