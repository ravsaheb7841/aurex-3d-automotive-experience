import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { homeSectionHref } from '@/utils/routes';

const links = [
  { href: '#collection', label: 'Collection' },
  { href: '#performance', label: 'Performance' },
  { href: '#design', label: 'Design' },
  { href: '#configurator', label: 'Configurator' },
  { href: '#interior', label: 'Interior' },
  { href: '#technology', label: 'Technology' },
  { href: '#gallery', label: 'Gallery' },
];

export default function Navigation() {
  const homePage = window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    if (menuOpen) {
      menu.removeAttribute('inert');
      menu.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true });
    } else {
      menu.setAttribute('inert', '');
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const sections = links
      .map(({ href }) => document.querySelector<HTMLElement>(href))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const currentId = visibleSections[0]?.target.id;
        if (currentId) setActiveSection((current) => current === currentId ? current : currentId);
      },
      { rootMargin: '-24% 0px -64% 0px', threshold: [0, 0.1, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-carbon-700/80 bg-carbon-950/90 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="container-x flex h-20 items-center justify-between">
        <a href={homePage ? '#top' : '/#top'} className="group flex items-center gap-3" aria-label="AUREX home">
          <span className="font-display text-xl font-semibold uppercase tracking-huge text-silver transition-colors duration-300 group-hover:text-white">
            AUREX
          </span>
          <span className="hidden h-3 w-px bg-carbon-500 sm:block" />
          <span className="hidden text-[10px] uppercase tracking-widest2 text-graphite-300 sm:block">
            Beyond Limits
          </span>
        </a>

        <ul className="hidden items-center gap-8 xl:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={homeSectionHref(link.href)}
                aria-current={activeSection === link.href.slice(1) ? 'location' : undefined}
                className={`nav-link-indicator relative py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-racing after:transition-transform after:duration-300 hover:text-silver ${
                  activeSection === link.href.slice(1)
                    ? 'text-silver after:scale-x-100'
                    : 'text-graphite-200 after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <a
            href={homeSectionHref('#enquiry')}
            className="hidden border border-carbon-500 px-6 py-3 font-display text-[11px] font-medium uppercase tracking-widest2 text-silver transition-all duration-500 hover:border-racing hover:bg-racing hover:text-white md:inline-flex"
          >
            Enquire
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="min-h-11 min-w-11 p-2 text-silver xl:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      <div
        ref={menuRef}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        className={`overflow-hidden border-carbon-700 bg-carbon-950/95 backdrop-blur-md transition-all duration-500 xl:hidden ${
          menuOpen ? 'max-h-[480px] border-t opacity-100' : 'pointer-events-none max-h-0 border-transparent opacity-0'
        }`}
      >
        <ul className="container-x flex flex-col gap-1 py-6">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={homeSectionHref(link.href)}
                onClick={closeMenu}
                aria-current={activeSection === link.href.slice(1) ? 'location' : undefined}
                className={`block border-l-2 py-3 pl-4 font-display text-sm uppercase tracking-[0.2em] transition-all duration-300 hover:text-silver ${
                  activeSection === link.href.slice(1)
                    ? 'border-racing text-silver'
                    : 'border-transparent text-graphite-200 hover:border-carbon-500'
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="mt-3">
            <a
              href={homeSectionHref('#enquiry')}
              onClick={closeMenu}
              className="btn-primary w-full"
            >
              Enquire
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
