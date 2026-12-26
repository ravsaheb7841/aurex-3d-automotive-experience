import { useEffect } from 'react';
import Footer from '@/components/Footer';
import Navigation from '@/components/Navigation';
import { policies, type PolicySlug } from '@/data/policies';

export default function PolicyPage({ slug }: { slug: PolicySlug }) {
  const policy = policies[slug];

  useEffect(() => {
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousTitle = document.title;
    const previousDescription = description?.content;

    document.title = policy.pageTitle;
    if (description) description.content = policy.description;

    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== undefined) {
        description.content = previousDescription;
      }
    };
  }, [policy]);

  return (
    <div className="min-h-screen bg-carbon-950 text-silver">
      <Navigation />
      <main id="main-content" className="container-x pb-24 pt-32 md:pb-32 md:pt-40">
        <div className="mx-auto max-w-4xl">
          <p className="section-label">AUREX · INFORMATION</p>
          <span className="section-rule" />
          <h1 className="mt-8 font-display text-4xl font-light uppercase leading-[1.1] tracking-wide text-silver sm:text-5xl md:text-6xl">
            {policy.title}
          </h1>
          <div className="mt-8 border border-racing/40 bg-racing/[0.06] p-5 sm:p-6">
            <p className="font-display text-[10px] font-medium uppercase tracking-[0.2em] text-racing-bright">
              Draft policy template · Business review required
            </p>
            <p className="mt-3 text-sm leading-relaxed text-graphite-200">
              This template contains editable placeholders and is not legal advice. Complete
              the business-specific details and have the final policy reviewed for the
              applicable jurisdiction before publishing.
            </p>
          </div>

          <article className="mt-12 divide-y divide-carbon-700 border-y border-carbon-700">
            {policy.sections.map((section, index) => (
              <section key={section.title} className="py-7 sm:py-9">
                <div className="flex gap-5 sm:gap-8">
                  <span
                    aria-hidden="true"
                    className="pt-1 font-display text-[10px] tracking-[0.2em] text-racing"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-medium uppercase tracking-[0.1em] text-silver sm:text-xl">
                      {section.title}
                    </h2>
                    <div className="mt-4 space-y-3">
                      {section.paragraphs.map((paragraph) => (
                        <p
                          key={paragraph}
                          className="max-w-3xl text-sm leading-7 text-graphite-300"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </article>

          <a href="/#top" className="btn-ghost mt-10">
            Back to Home
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
