import React, { useEffect, useState } from 'react';
import { useLanguage } from '../lib/LanguageContext';

interface SiteNavbarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

const BrandMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`logo-font relative inline-block font-medium text-brand-text ${className}`}>
    <svg aria-hidden="true" viewBox="0 0 36 42" className="absolute -top-3 -right-1 z-10 h-7 w-[18px] rotate-12 overflow-visible" style={{ filter: "drop-shadow(0 1px 2px rgba(75, 48, 40, 0.3))" }}>
      <path d="M4 27C9 21 17 10 25 4c4-3 8 0 7 4l-2 15c-7-3-14-1-21 7z" fill="#d71920" />
      <path d="M4 25c7-5 16-8 25-4 4 1 6 4 4 8-2 3-4 4-7 2-7-4-14-1-19 3-3 2-6 1-6-3 0-2 1-4 3-6z" fill="#fff7ed" />
      <path d="M5 26c7-5 15-6 22-4" fill="none" stroke="#eadfd4" strokeWidth="1.2" opacity=".8" />
      <circle cx="32" cy="7" r="3.8" fill="#fff7ed" />
      <circle cx="33" cy="6" r="1" fill="#fff" opacity=".9" />
    </svg>
    Weekplore
  </span>
);

const SiteNavbar: React.FC<SiteNavbarProps> = ({ activePage, onNavigate }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const navItems = [
    { label: t('nav.home', { stripAccents: true }), id: 'home' },
    { label: t('nav.events', { stripAccents: true }), id: 'events' },
    { label: t('nav.privateEvents', { stripAccents: true }), id: 'private-events' },
    { label: t('nav.about', { stripAccents: true }), id: 'about' },
  ];

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [activePage]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isDrawerOpen]);

  const handleNavigate = (page: string) => {
    setIsDrawerOpen(false);
    onNavigate(page);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-brand-border/50 bg-brand-bg/90 px-4 py-3 backdrop-blur-xl md:px-6 md:py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <button
            onClick={() => handleNavigate('home')}
            className="group flex items-center gap-1"
          >
            <BrandMark className="text-2xl transition-colors duration-500 group-hover:text-brand-gold md:text-3xl" />
          </button>

          <div className="hidden gap-10 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`group relative text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 ${activePage === item.id
                  ? 'text-brand-text'
                  : 'text-brand-text/50 hover:text-brand-text'
                  }`}
              >
                {item.label}
                <span
                  className={`absolute -bottom-1 left-0 h-[2px] bg-brand-gold transition-all duration-500 ${activePage === item.id ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                />
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <button
              onClick={() => setLanguage(language === 'gr' ? 'en' : 'gr')}
              className="text-xs font-bold uppercase tracking-widest text-brand-text/50 hover:text-brand-text transition-colors"
            >
              {language === 'gr' ? 'EN' : 'GR'}
            </button>

            {activePage !== 'admin' && (
              <button
                onClick={() => handleNavigate(activePage === 'events' ? 'about' : 'events')}
                className="min-h-11 items-center justify-center rounded-full bg-brand-text px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-brand-bg transition-colors hover:bg-brand-gold"
              >
                {activePage === 'events' ? t('nav.about') : t('nav.book')}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-border bg-white/80 p-2 text-brand-text transition-colors hover:border-brand-gold hover:text-brand-gold md:hidden"
            aria-expanded={isDrawerOpen}
            aria-label="Open navigation"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </nav>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end md:hidden" aria-modal="true" role="dialog">
          <button
            type="button"
            className="absolute inset-0 bg-brand-text/45 backdrop-blur-[2px]"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close navigation"
          />

          <aside className="relative flex h-full w-[min(88vw,22rem)] flex-col border-l border-brand-border bg-brand-bg shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-border/60 px-5 py-4">
              <BrandMark className="text-2xl" />
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-gold p-2 text-brand-gold transition-colors hover:bg-brand-gold hover:text-white"
                aria-label="Close navigation"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-1 flex-col px-4 py-6">
              <div className="flex items-center justify-between px-4 py-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-text/50">Language</span>
                <button
                  onClick={() => setLanguage(language === 'gr' ? 'en' : 'gr')}
                  className="rounded-full border border-brand-border px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-text transition-colors hover:border-brand-gold hover:text-brand-gold"
                >
                  {language === 'gr' ? 'EN' : 'GR'}
                </button>
              </div>

              <div className="grid gap-3">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`flex min-h-12 items-center rounded-2xl px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.22em] transition-colors ${activePage === item.id
                      ? 'bg-brand-text text-brand-bg'
                      : 'bg-white text-brand-text hover:bg-brand-bg/60'
                      }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {activePage !== 'admin' && (
                <button
                  onClick={() => handleNavigate(activePage === 'events' ? 'about' : 'events')}
                  className="mt-auto flex min-h-12 items-center justify-center rounded-full bg-brand-text px-5 py-3 text-[10px] font-bold uppercase tracking-[0.28em] text-brand-bg transition-colors hover:bg-brand-gold"
                >
                  {activePage === 'events' ? t('nav.about', { stripAccents: true }) : t('nav.book', { stripAccents: true })}
                </button>
              )}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
};

export default SiteNavbar;



