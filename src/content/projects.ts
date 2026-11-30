// TODO(replace): all three projects are placeholders built on AI-generated imagery.
// Replace names, locations, specs, copy and photos with real jobs before launch.

export type ProjectType = 'residential' | 'commercial';

export type Project = {
  slug: string;
  name: string;
  location: string;
  type: ProjectType;
  spec: { label: string; value: string }[];
  summary: string;
  story: string;
  image: string;
  imageAlt: string;
  gallery: { image: string; alt: string }[];
  placeholder: boolean;
};

export const projects: Project[] = [
  {
    // TODO(replace): real project
    slug: 'kitchen-skylights',
    name: 'Kitchen Skylights',
    location: 'DEL MAR',
    type: 'residential',
    spec: [
      { label: 'Type', value: 'Residential' },
      { label: 'Skylights', value: '2 × fixed deck-mount' },
      { label: 'Scope', value: 'New-cut, framing, finish' },
    ],
    summary: 'Two openings over the island turn a dim galley into the brightest room in the house.',
    story:
      'The kitchen sat at the centre of the plan with no exterior wall to borrow light from. We placed two skylights directly over the island, aligned with the cabinetry lines so they read as part of the original design, and finished the wells in smooth plaster to spread the light evenly across the stone.',
    image: '03-project-kitchen-REPLACE-real-photo',
    imageAlt: 'A modern kitchen with two skylights above a travertine island',
    gallery: [
      { image: '03-project-kitchen-REPLACE-real-photo', alt: 'Kitchen island lit by two skylights' },
      { image: '09-process-04-finish', alt: 'Detail of a finished skylight with a linen shade' },
      { image: '08-process-03-installation', alt: 'Looking up through a white light well' },
    ],
    placeholder: true,
  },
  {
    // TODO(replace): real project
    slug: 'vaulted-living-room',
    name: 'Vaulted Living Room',
    location: 'RANCHO SANTA FE',
    type: 'residential',
    spec: [
      { label: 'Type', value: 'Residential' },
      { label: 'Skylights', value: '2 × venting' },
      { label: 'Scope', value: 'Replacement, shades, trim' },
    ],
    summary: 'Replacing tired domes with clean, venting units and soft shades for all-day comfort.',
    story:
      'Aging acrylic domes had yellowed and let heat pour into a tall living room. We replaced them with venting units sized to the existing rafters, added light-filtering shades for the afternoon sun, and rebuilt the trim so the new openings sit flush with the vaulted ceiling.',
    image: '04-project-living-REPLACE-real-photo',
    imageAlt: 'A serene vaulted living room with two skylights',
    gallery: [
      { image: '04-project-living-REPLACE-real-photo', alt: 'Vaulted living room with skylights' },
      { image: '02-about', alt: 'Daylight falling across a plaster wall and oak bench' },
      { image: '07-process-02-layout', alt: 'Architectural model with skylight cutouts' },
    ],
    placeholder: true,
  },
  {
    // TODO(replace): real project
    slug: 'showroom-ridge-light',
    name: 'Showroom Ridge Light',
    location: 'LITTLE ITALY',
    type: 'commercial',
    spec: [
      { label: 'Type', value: 'Commercial' },
      { label: 'Skylights', value: '1 × linear ridge' },
      { label: 'Scope', value: 'Custom design, install' },
    ],
    summary: 'A single linear ridge skylight gives a retail floor even, glare-free daylight.',
    story:
      'The showroom needed light that flattered products without hot spots. A continuous ridge skylight runs the length of the space, bringing soft, even daylight onto the floor and reducing the need for overhead lighting during business hours.',
    image: '05-project-commercial-REPLACE-real-photo',
    imageAlt: 'An upscale boutique showroom lit by a linear ridge skylight',
    gallery: [
      { image: '05-project-commercial-REPLACE-real-photo', alt: 'Boutique showroom with ridge skylight' },
      { image: '06-process-01-consultation', alt: 'Plans and glass samples on an oak table' },
      { image: '08-process-03-installation', alt: 'Looking up through a deep light well' },
    ],
    placeholder: true,
  },
];

export const projectsSection = {
  label: 'SELECTED WORK',
  headline: ['Rooms', 'Transformed', 'by Light'],
  allLabel: 'View all projects',
  cardLink: 'View project',
};

export const projectsPage = {
  label: 'PROJECTS',
  headline: ['Work in', 'Daylight'],
  intro: 'A selection of homes and businesses across San Diego County where the right opening changed how a room feels.',
  filters: [
    { id: 'all', label: 'All' },
    { id: 'residential', label: 'Residential' },
    { id: 'commercial', label: 'Commercial' },
  ] as const,
};
