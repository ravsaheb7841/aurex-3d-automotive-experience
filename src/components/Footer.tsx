import { ArrowUpRight } from 'lucide-react';
import { homeSectionHref } from '@/utils/routes';

const columns = [
  {
    title: 'Vehicles',
    links: [
      { label: 'GT-1', href: '#collection' },
      { label: 'Shadow', href: '#collection' },
      { label: 'Veloce', href: '#collection' },
      { label: 'Bespoke Commissions', href: '#enquiry' },
    ],
  },
  {
    title: 'World of AUREX',
    links: [
      { label: 'Atelier', href: '#configurator' },
      { label: 'Heritage', href: '#design' },
      { label: 'Motorsport', href: '#performance' },
      { label: 'Careers', href: '#enquiry' },
    ],
  },
  {
    title: 'Ownership',
    links: [
      { label: 'Private Client Office', href: '#enquiry' },
      { label: 'Service & Maintenance', href: '#enquiry' },
      { label: 'Certified Pre-Owned', href: '#enquiry' },
      { label: 'Financial Services', href: '#enquiry' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-carbon-700 bg-carbon-950">
      <div className="container-x py-20 md:py-24">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a href={homeSectionHref('#top')} className="font-display text-3xl font-semibold uppercase tracking-huge text-silver">
              AUREX
            </a>
            <p className="mt-2 font-display text-[11px] uppercase tracking-[0.4em] text-racing-bright">
              Beyond Limits
            </p>
            <p className="mt-8 max-w-sm text-sm leading-relaxed text-graphite-300">
              AUREX is a premium automotive concept exploring hand-finished hyper
              grand tourers, considered engineering and a more personal relationship with the road.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title} className="lg:col-span-2">
              <h3 className="font-display text-[11px] font-medium uppercase tracking-widest2 text-graphite-400">
                {column.title}
              </h3>
              <ul className="mt-6 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={homeSectionHref(link.href)}
                      className="group inline-flex items-center gap-1 text-sm text-graphite-200 transition-colors duration-300 hover:text-silver"
                    >
                      {link.label}
                      <ArrowUpRight
                        size={12}
                        strokeWidth={1.5}
                        className="opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-1" />
        </div>

        <div className="mt-16 overflow-hidden border-y border-carbon-700 py-6" aria-hidden>
          <div className="flex w-max animate-ticker gap-16">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center gap-16">
                {['Beyond Limits', 'Handcrafted in Modena', 'Series I — Allocation Open', 'AUREX Shadow — 88 Units', 'Est. MMXXV'].map(
                  (text) => (
                    <span
                      key={text}
                      className="whitespace-nowrap font-display text-sm uppercase tracking-[0.4em] text-carbon-500"
                    >
                      {text}
                      <span className="ml-16 inline-block h-1.5 w-1.5 bg-racing/60" />
                    </span>
                  )
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-graphite-400 md:flex-row md:items-center">
          <p>© MMXXVI AUREX. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="/privacy/" className="transition-colors hover:text-silver">Privacy</a>
            <a href="/legal/" className="transition-colors hover:text-silver">Legal</a>
            <a href="/cookies/" className="transition-colors hover:text-silver">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
