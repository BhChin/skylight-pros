import type { Metadata } from 'next';
import { site } from '@/content/site';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.skylightpros.com').replace(/\/$/, '');
export const ogImage = '/images/optimized/01-hero-PLACEHOLDER-replace-with-video-1280.webp';

export function pageMetadata({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const url = siteUrl + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: title ? title + ' | ' + site.name + ' San Diego' : site.name + ' San Diego',
      description,
      url,
      siteName: site.name,
      locale: 'en_US',
      type: 'website',
      images: [{ url: ogImage, width: 1280, height: 714, alt: 'A vaulted great room filled with daylight from three skylights' }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': siteUrl + '/#business',
    name: site.name,
    url: siteUrl,
    telephone: site.phone.e164,
    email: site.email,
    image: siteUrl + ogImage,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    areaServed: site.areaServed,
    knowsAbout: ['Skylight installation', 'Skylight replacement', 'Skylight repair', 'VELUX skylights', 'Sun tunnels'],
  };
}
