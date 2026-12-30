import React, { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, authFetch } from './lib/firebase.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { PujasPage } from './pages/PujasPage.tsx';
import { BookingFlowPage } from './pages/BookingFlowPage.tsx';
import { PanchangPage } from './pages/PanchangPage.tsx';
import { BlogPage } from './pages/BlogPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { CustomerDashboard } from './pages/CustomerDashboard.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import type {
  AppRoute,
  BlogItem,
  Lang,
  PujaItem,
  ServiceItem,
  SlotItem,
  TestimonialItem,
  UserProfile,
} from './types.ts';

function parsePathname(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/services') return { page: 'services' };
  if (clean.startsWith('/services/')) return { page: 'service-detail', slug: clean.slice('/services/'.length) };
  if (clean === '/pujas') return { page: 'pujas' };
  if (clean.startsWith('/pujas/')) return { page: 'puja-detail', slug: clean.slice('/pujas/'.length) };
  if (clean === '/book-puja') return { page: 'book-puja' };
  if (clean === '/consultation') return { page: 'consultation' };
  if (clean.startsWith('/booking/')) return { page: 'booking-status', bookingCode: clean.slice('/booking/'.length) };
  if (clean === '/panchang') return { page: 'panchang' };
  if (clean === '/blog') return { page: 'blog' };
  if (clean.startsWith('/blog/')) return { page: 'blog-detail', slug: clean.slice('/blog/'.length) };
  if (clean === '/contact') return { page: 'contact' };
  if (clean.startsWith('/legal/')) return { page: 'legal', slug: clean.slice('/legal/'.length) };
  if (clean === '/dashboard') return { page: 'dashboard' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function routeToPath(r: AppRoute): string {
  switch (r.page) {
    case 'home':
      return '/';
    case 'services':
      return '/services';
    case 'service-detail':
      return `/services/${r.slug || ''}`;
    case 'pujas':
      return '/pujas';
    case 'puja-detail':
      return `/pujas/${r.slug || ''}`;
    case 'book-puja':
      return '/book-puja';
    case 'consultation':
      return '/consultation';
    case 'booking-status':
      return `/booking/${r.bookingCode || ''}`;
    case 'panchang':
      return '/panchang';
    case 'blog':
      return '/blog';
    case 'blog-detail':
      return `/blog/${r.slug || ''}`;
    case 'contact':
      return '/contact';
    case 'legal':
      return `/legal/${r.slug || 'privacy'}`;
    case 'dashboard':
      return '/dashboard';
    case 'admin':
      return '/admin';
  }
}

export default function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('sss_lang');
      return saved === 'en' ? 'en' : 'hi';
    } catch {
      return 'hi';
    }
  });

  const setLang = (next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem('sss_lang', next);
    } catch {
      // ignore storage errors
    }
  };

  const [route, setRoute] = useState<AppRoute>(() => parsePathname(window.location.pathname));
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [pujas, setPujas] = useState<PujaItem[]>([]);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [gatewayConfigured, setGatewayConfigured] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState('');

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadBootstrap = useCallback(() => {
    fetch('/api/bootstrap')
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load catalog');
        setServices(json.services || []);
        setPujas(json.pujas || []);
        setSlots(json.slots || []);
        setBlogs(json.blogs || []);
        setTestimonials(json.testimonials || []);
        setSettings(json.settings || {});
        setGatewayConfigured(Boolean(json.gatewayConfigured));
        setBootError('');
      })
      .catch((err: unknown) => {
        setBootError(err instanceof Error ? err.message : 'Unable to connect to server.');
      })
      .finally(() => setBootLoading(false));
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const res = await authFetch('/api/me');
        if (res.ok) {
          const json = await res.json();
          setUserProfile(json.user || null);
        } else {
          setUserProfile(null);
        }
      } catch {
        setUserProfile(null);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parsePathname(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const targetPath = routeToPath(next);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#070C1D] text-[#F7F1E3]">
      <Navbar
        lang={lang}
        setLang={setLang}
        route={route}
        navigate={navigate}
        userProfile={userProfile}
      />

      {bootError && (
        <div className="mx-auto mt-6 max-w-4xl px-4">
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-sm text-rose-200 flex items-center justify-between gap-4">
            <span>{bootError}</span>
            <button type="button" onClick={loadBootstrap} className="underline text-xs shrink-0">
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {bootLoading && route.page === 'home' ? (
          <div className="mx-auto max-w-7xl px-4 py-24 text-center space-y-3">
            <p className="font-display text-3xl text-[#E9CE7A]">शुभसंकल्पसेवा</p>
            <p className="text-sm text-[#C9BFA7]">
              {lang === 'hi' ? 'वैदिक सेवाएं लोड हो रही हैं...' : 'Loading ShubhSankalpSewa...'}
            </p>
          </div>
        ) : (
          <>
            {route.page === 'home' && (
              <HomePage
                lang={lang}
                setLang={setLang}
                services={services}
                pujas={pujas}
                testimonials={testimonials}
                settings={settings}
                navigate={navigate}
              />
            )}
            {(route.page === 'services' || route.page === 'service-detail') && (
              <ServicesPage
                lang={lang}
                services={services}
                detailSlug={route.page === 'service-detail' ? route.slug : undefined}
                navigate={navigate}
              />
            )}
            {(route.page === 'pujas' || route.page === 'puja-detail') && (
              <PujasPage
                lang={lang}
                pujas={pujas}
                detailSlug={route.page === 'puja-detail' ? route.slug : undefined}
                navigate={navigate}
              />
            )}
            {(route.page === 'book-puja' ||
              route.page === 'consultation' ||
              route.page === 'booking-status') && (
              <BookingFlowPage
                lang={lang}
                mode={
                  route.page === 'book-puja'
                    ? 'puja'
                    : route.page === 'consultation'
                    ? 'consultation'
                    : 'status'
                }
                pujas={pujas}
                services={services}
                slots={slots}
                preselectId={route.preselectId}
                initialBookingCode={route.bookingCode}
                initialAccessToken={route.accessToken}
                userProfile={userProfile}
                gatewayConfigured={gatewayConfigured}
                navigate={navigate}
              />
            )}
            {route.page === 'panchang' && <PanchangPage lang={lang} />}
            {(route.page === 'blog' || route.page === 'blog-detail') && (
              <BlogPage
                lang={lang}
                blogs={blogs}
                detailSlug={route.page === 'blog-detail' ? route.slug : undefined}
                navigate={navigate}
              />
            )}
            {route.page === 'contact' && <ContactPage lang={lang} settings={settings} />}
            {route.page === 'legal' && <LegalPage lang={lang} slug={route.slug} navigate={navigate} />}
            {route.page === 'dashboard' && (
              <CustomerDashboard
                lang={lang}
                userProfile={userProfile}
                authReady={authReady}
                slots={slots}
                onProfileUpdated={(u) => setUserProfile(u)}
                navigate={navigate}
              />
            )}
            {route.page === 'admin' && (
              <AdminDashboard
                lang={lang}
                userProfile={userProfile}
                authReady={authReady}
                onCatalogChanged={loadBootstrap}
              />
            )}
          </>
        )}
      </div>

      <Footer
        lang={lang}
        setLang={setLang}
        navigate={navigate}
        userProfile={userProfile}
        settings={settings}
      />
    </div>
  );
}
