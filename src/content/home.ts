import { site } from './site';

export const hero = {
  // "SINCE [YEARS TBD]" is dropped until years are confirmed (open question 1)
  label: site.yearsInBusiness ? `SAN DIEGO COUNTY · ${site.yearsInBusiness}+ YEARS` : 'SAN DIEGO COUNTY',
  headline: ['Bringing Light', 'Into Every Space'],
  subline: 'Custom skylight design, installation and repair. Planned, built and finished by our own team.',
  // TODO(hero-video): replace placeholder image with hero video from Runway (muted, loop, playsInline, poster = current image)
  posterSrc: '/images/01-hero-PLACEHOLDER-replace-with-video',
  posterImage: '01-hero-PLACEHOLDER-replace-with-video',
  videoSrc: undefined as string | undefined,
  alt: 'A refined vaulted great room with oak beams and three skylights casting late-afternoon light',
  scrollCue: 'SCROLL TO EXPLORE',
};

export const intro = {
  label: 'OUR APPROACH',
  headline: ['Daylight,', 'designed around', 'how you live.'],
  text: 'A skylight should feel like it was always part of the house. We study how sun moves through your rooms, design the right opening, and handle every step in-house, from the first measurement to the final trim.',
  link: { label: 'About us', href: '/about' },
  image: '02-about',
  alt: 'A soft rectangle of daylight falling across a plaster wall and an oak bench',
};

export const testimonialsSection = { label: 'CLIENT WORDS', prev: 'Previous', next: 'Next' };
