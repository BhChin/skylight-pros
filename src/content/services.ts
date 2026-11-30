// Six service blocks for /services. General, accurate copy only:
// no warranties, prices, certifications or time guarantees beyond what the client has stated.

export const servicesPage = {
  label: 'SERVICES',
  headline: ['Everything', 'Skylights'],
  intro: 'From a single replacement to a custom new-cut opening, one in-house team handles the whole job: consultation, layout, installation and finish.',
  repair: {
    label: 'REPAIRS',
    headline: 'Leaking or damaged skylight?',
    text: 'Call us and describe what you’re seeing. We’ll tell you what we can over the phone and schedule a visit.',
  },
};

export const services = [
  {
    n: '01',
    slug: 'installation',
    title: 'Installation',
    text: 'New skylights fitted to your roof type, ceiling and the way you use the room. We size and place each unit for the light you want, then frame, flash and seal it properly.',
    bullets: ['Fixed, venting and solar-powered units', 'Flat, pitched and vaulted ceilings', 'Flashing matched to your roofing', 'Interior well and drywall finish'],
    image: '08-process-03-installation',
    alt: 'Looking up through a deep white light well to a clear blue sky',
  },
  {
    n: '02',
    slug: 'replacement',
    title: 'Replacement',
    text: 'Older domes and worn units can leak, yellow or let in too much heat. We remove the old skylight, inspect the opening and fit a modern unit that suits the space.',
    bullets: ['Removal of old domes and units', 'Inspection of the existing opening', 'Upgrade to venting or solar models', 'New flashing and interior trim'],
    image: '04-project-living-REPLACE-real-photo',
    alt: 'A vaulted living room with two skylights',
  },
  {
    n: '03',
    slug: 'repair',
    title: 'Repair',
    text: 'Leaks, condensation, cracked glazing and failed seals. We find the source of the problem and fix it, or tell you honestly when replacement is the better option.',
    bullets: ['Leak diagnosis', 'Flashing and seal repair', 'Glazing and component replacement', 'Water-damage trim repair'],
    image: '09-process-04-finish',
    alt: 'A finished flat skylight with a half-drawn linen shade',
  },
  {
    n: '04',
    slug: 'custom-new-cut',
    title: 'Custom & New-Cut',
    text: 'New openings planned around your existing structure, rooflines and interior layout. We design the size and position with you, then cut, frame and finish the opening in-house.',
    bullets: ['Site measurement and layout', 'Planning around rafters and trusses', 'Single, paired and linear arrangements', 'Residential and commercial projects'],
    image: '07-process-02-layout',
    alt: 'A white architectural massing model with skylight cutouts',
  },
  {
    n: '05',
    slug: 'sun-tunnels',
    title: 'VELUX Sun Tunnels',
    text: 'Where a full skylight won’t fit, a sun tunnel brings daylight through the attic into hallways, bathrooms and closets through a compact reflective tube.',
    bullets: ['Rigid and flexible tunnels', 'Hallways, baths and closets', 'Minimal ceiling opening', 'Installed by a certified VELUX specialist'],
    image: '02-about',
    alt: 'A soft rectangle of daylight across a plaster wall and an oak bench',
  },
  {
    n: '06',
    slug: 'accessories',
    title: 'Accessories',
    text: 'Shades, blinds and controls to manage glare and heat. We fit them to new and existing skylights so the light works for the room at every hour.',
    bullets: ['Light-filtering and blackout shades', 'Exterior heat-control awnings', 'Manual, electric and solar controls', 'Fitted to existing skylights'],
    image: '06-process-01-consultation',
    alt: 'Plans, glass samples and a tape measure on a pale oak table',
  },
] as const;

// The service options used by the quote form
export const serviceOptions = ['Installation', 'Replacement', 'Repair', 'Custom / New-Cut', 'Sun Tunnel', 'Not sure'] as const;
