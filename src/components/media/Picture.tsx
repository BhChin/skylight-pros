import manifest from '@/content/image-manifest.json';

type ManifestEntry = { width: number; height: number; widths: number[]; blur: string; formats?: string[] };
const images = manifest as Record<string, ManifestEntry>;

export type PictureProps = {
  /** manifest key, e.g. "02-about" */
  name: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** show the blurred placeholder behind the image while it loads */
  blur?: boolean;
  /** art direction: a different crop (manifest key) for phones (<768px) */
  mobileName?: string;
};

export const MOBILE = '(max-width: 767px)';
export const DESKTOP = '(min-width: 768px)';

export const imageSrc = (name: string, w: number, ext: 'avif' | 'webp' = 'webp') =>
  `/images/optimized/${name}-${w}.${ext}`;

export function getImage(name: string) {
  const entry = images[name];
  if (!entry) throw new Error(`Image "${name}" missing from image-manifest.json — run npm run images`);
  return entry;
}

/** Responsive <picture> built from our own AVIF/WebP pipeline (no Next image optimizer). */
export function Picture({ name, alt, sizes = '100vw', priority = false, className, imgClassName, blur = true, mobileName }: PictureProps) {
  const img = getImage(name);
  const set = (n: string, ext: 'avif' | 'webp') => getImage(n).widths.map((w) => `${imageSrc(n, w, ext)} ${w}w`).join(', ');
  const srcset = (ext: 'avif' | 'webp') => set(name, ext);
  const fallbackW = img.widths.find((w) => w >= 1280) ?? img.widths[img.widths.length - 1];
  return (
    <picture className={className}>
      {mobileName && <source media={MOBILE} type="image/avif" srcSet={set(mobileName, 'avif')} sizes={sizes} />}
      {mobileName && <source media={MOBILE} type="image/webp" srcSet={set(mobileName, 'webp')} sizes={sizes} />}
      <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc(name, fallbackW)}
        alt={alt}
        width={img.width}
        height={img.height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={imgClassName}
        style={blur ? { backgroundImage: `url(${img.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
      />
    </picture>
  );
}
