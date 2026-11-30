import type { Metadata } from 'next';
import { QuoteForm } from '@/components/forms/QuoteForm';
import { LightDrift } from '@/components/motion/LightDrift';
import { RevealText } from '@/components/motion/RevealText';
import { JsonLd } from '@/components/seo/JsonLd';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextRoll } from '@/components/ui/TextRoll';
import { contactPage } from '@/content/contact';
import { site } from '@/content/site';
import { localBusinessJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Contact & Free Quote',
  description: 'Call (619) 339-9850 or request a free skylight quote online. Skylight Pros serves all of San Diego County from our workshop in San Diego.',
  path: '/contact',
});

export default function ContactPage() {
  const { labels } = contactPage;
  return (
    <main id="main">
      <JsonLd data={localBusinessJsonLd()} />
      <section data-hero aria-labelledby="page-title" className="relative overflow-clip bg-cream pb-section pt-40 text-ink">
        <LightDrift from={{ x: '-15%', y: '5%' }} to={{ x: '20%', y: '45%' }} opacity={0.1} />
        <div className="grid-site relative gap-y-u-96">
          {/* left: details */}
          <div className="col-span-full md:col-span-5">
            <SectionLabel>{contactPage.label}</SectionLabel>
            <RevealText as="h1" id="page-title" immediate className="type-display-xl mt-u-24">
              {contactPage.headline[0]}
              <br />
              {contactPage.headline[1]}
            </RevealText>
            <p className="type-body-lg mt-u-48 max-w-[40ch]">{contactPage.intro}</p>

            <dl className="mt-u-64">
              <div className="border-t border-ink-10 py-u-16">
                <dt className="type-label-muted text-ink-60">{labels.phone}</dt>
                <dd className="mt-2">
                  <a href={site.phone.href} className="roll-trigger type-display-lg tabular-nums" aria-label={'Call ' + site.phone.display}>
                    <TextRoll>{site.phone.display}</TextRoll>
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-x-grid border-t border-ink-10 py-u-16 sm:grid-cols-2">
                <div>
                  <dt className="type-label-muted text-ink-60">{labels.email}</dt>
                  <dd className="type-body-lg mt-2">
                    <a href={'mailto:' + site.email} className="break-all underline decoration-ink-10 underline-offset-4 hover:decoration-ink">
                      {site.email}
                    </a>
                  </dd>
                </div>
                <div className="mt-u-16 sm:mt-0">
                  <dt className="type-label-muted text-ink-60">{labels.address}</dt>
                  <dd className="type-body-lg mt-2 not-italic">
                    {site.address.street}
                    <br />
                    {site.address.city}, {site.address.region} {site.address.postalCode}
                  </dd>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-x-grid border-y border-ink-10 py-u-16 sm:grid-cols-2">
                <div>
                  <dt className="type-label-muted text-ink-60">{labels.area}</dt>
                  <dd className="type-body-lg mt-2">{site.serviceArea}</dd>
                </div>
                <div className="mt-u-16 sm:mt-0">
                  <dt className="type-label-muted text-ink-60">{labels.hours}</dt>
                  {/* TODO(client): business hours (open question 4) */}
                  <dd className="type-body-lg mt-2">{site.hours}</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* right: form */}
          <div className="col-span-full md:col-span-6 md:col-start-7 md:pt-u-128">
            <QuoteForm />
          </div>
        </div>
      </section>
    </main>
  );
}
