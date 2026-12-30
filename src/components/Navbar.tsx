import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute, Lang, UserProfile } from '../types.ts';

interface NavbarProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  userProfile: UserProfile | null;
}

export function Navbar({ lang, setLang, route, navigate, userProfile }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { labelHi: string; labelEn: string; target: AppRoute; activePages: AppRoute['page'][] }[] = [
    { labelHi: 'सेवाएं', labelEn: 'Services', target: { page: 'services' }, activePages: ['services', 'service-detail'] },
    { labelHi: 'ऑनलाइन पूजा', labelEn: 'Pujas', target: { page: 'pujas' }, activePages: ['pujas', 'puja-detail', 'book-puja'] },
    { labelHi: 'पंचांग', labelEn: 'Panchang', target: { page: 'panchang' }, activePages: ['panchang'] },
    { labelHi: 'ब्लॉग', labelEn: 'Blog', target: { page: 'blog' }, activePages: ['blog', 'blog-detail'] },
    { labelHi: 'संपर्क', labelEn: 'Contact', target: { page: 'contact' }, activePages: ['contact'] },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#070C1D]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="font-display text-xl font-bold tracking-wide text-[#E9CE7A] hover:text-[#FFF5D1] transition-colors whitespace-nowrap shrink-0 sm:text-2xl"
        >
          ShubhSankalpSewa
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#E5DEC9]">
          {navItems.map((item) => {
            const active = item.activePages.includes(route.page);
            return (
              <button
                key={item.labelEn}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#E9CE7A] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-[#D4AF37]'
                    : 'text-[#E5DEC9]/85 hover:text-[#E9CE7A]'
                }`}
              >
                {lang === 'hi' ? item.labelHi : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav({ page: 'consultation' })}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D] transition-colors hover:bg-[#E9CE7A] whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? 'परामर्श बुक करें' : 'Book Consultation'}
          </button>

          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#E9CE7A] lg:hidden hover:bg-[#D4AF37]/10 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D4AF37]/20 bg-[#0A1026] px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav({ page: 'home' })}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#F7F1E3] hover:bg-[#D4AF37]/10"
            >
              {lang === 'hi' ? 'मुख्य पृष्ठ' : 'Home'}
            </button>
            {navItems.map((item) => (
              <button
                key={item.labelEn}
                type="button"
                onClick={() => handleNav(item.target)}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#F7F1E3] hover:bg-[#D4AF37]/10"
              >
                {lang === 'hi' ? item.labelHi : item.labelEn}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav({ page: 'dashboard' })}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#E9CE7A] hover:bg-[#D4AF37]/10"
            >
              {lang === 'hi' ? 'मेरा खाता / बुकिंग्स' : 'My Dashboard'}
            </button>
            {userProfile?.role === 'admin' && (
              <button
                type="button"
                onClick={() => handleNav({ page: 'admin' })}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#E9CE7A] hover:bg-[#D4AF37]/10"
              >
                {lang === 'hi' ? 'एडमिन डैशबोर्ड' : 'Admin Dashboard'}
              </button>
            )}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#D4AF37]/15 pt-4">
            <div className="inline-flex rounded-lg border border-[#D4AF37]/25 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                  lang === 'hi' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#C9BFA7]'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                  lang === 'en' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#C9BFA7]'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNav({ page: 'consultation' })}
              className="flex-1 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-center text-xs font-semibold text-[#070C1D]"
            >
              {lang === 'hi' ? 'परामर्श बुक करें' : 'Book Consultation'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
