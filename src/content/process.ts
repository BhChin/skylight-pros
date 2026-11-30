export const processSection = {
  label: 'HOW WE WORK',
  headline: ['Four Steps', 'to Better Light'],
  linkLabel: 'Start with a consultation',
  linkHref: '/contact',
};

export const processSteps = [
  {
    n: '01',
    title: 'Consultation',
    text: 'We visit, measure, and talk through how you use the space, what light you want, and when you want it.',
    image: '06-process-01-consultation',
    alt: 'Architectural plans, glass samples and a tape measure on a pale oak table',
  },
  {
    n: '02',
    title: 'Layout & Design',
    text: 'We plan the size, placement and type of skylight or sun tunnel around your roof structure and the path of the sun.',
    image: '07-process-02-layout',
    alt: 'A white architectural massing model with rectangular skylight cutouts',
  },
  {
    n: '03',
    title: 'Installation',
    text: 'Our own crew cuts, frames, flashes and seals each opening for a watertight, code-compliant install.',
    image: '08-process-03-installation',
    alt: 'Looking up through a deep white light well to a clear blue sky',
  },
  {
    n: '04',
    title: 'Finish',
    text: 'Drywall, trim, paint and shades, done by us, so the skylight looks original to the home.',
    image: '09-process-04-finish',
    alt: 'A finished flat skylight with a half-drawn linen shade in a sloped ceiling',
  },
] as const;
