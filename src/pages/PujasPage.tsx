import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MessageCircle,
  Search,
} from 'lucide-react';
import { SafeImage } from '../components/MandalaArtwork.tsx';
import { buildWhatsAppUrl } from '../lib/constants.ts';
import type { AppRoute, Lang, PujaItem } from '../types.ts';

interface PujasPageProps {
  lang: Lang;
  pujas: PujaItem[];
  detailSlug?: string;
  navigate: (route: AppRoute) => void;
}

const PUJA_CATEGORIES = [
  { id: 'all', hi: 'सभी पूजाएं', en: 'All Pujas' },
  { id: 'shanti', hi: 'शांति एवं जाप', en: 'Shanti & Jaap' },
  { id: 'dosh_nivaran', hi: 'दोष निवारण', en: 'Dosh Nivaran' },
  { id: 'prosperity', hi: 'लक्ष्मी एवं कथा', en: 'Prosperity & Katha' },
  { id: 'sanskar', hi: 'गृह प्रवेश व संस्कार', en: 'Griha & Sanskar' },
  { id: 'special', hi: 'विशेष अनुष्ठान', en: 'Special Anushthan' },
];

export function PujasPage({ lang, pujas, detailSlug, navigate }: PujasPageProps) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  if (detailSlug) {
    const puja = pujas.find((p) => p.slug === detailSlug);
    if (!puja) {
      return (
        <main className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="font-display text-3xl text-[#FFF8E7]">
            {lang === 'hi' ? 'पूजा नहीं मिली' : 'Puja not found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate({ page: 'pujas' })}
            className="mt-6 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070C1D]"
          >
            {lang === 'hi' ? 'सभी पूजाएं देखें' : 'Back to Pujas'}
          </button>
        </main>
      );
    }

    const benefits = (lang === 'hi' ? puja.benefitsHi : puja.benefitsEn)
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const dates =
      puja.availableDatesList ||
      (() => {
        try {
          return JSON.parse(puja.availableDates) as string[];
        } catch {
          return [];
        }
      })();

    const waUrl = buildWhatsAppUrl(
      lang === 'hi'
        ? `नमस्ते ShubhSankalpSewa जी, मुझे "${puja.nameHi}" (दक्षिणा ₹${puja.priceInr}) बुक करनी है। कृपया उपलब्ध मुहूर्त बताएं।`
        : `Namaste ShubhSankalpSewa, I would like to book "${puja.nameEn}" (₹${puja.priceInr}). Please share available muhurat dates.`
    );

    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate({ page: 'pujas' })}
          className="inline-flex items-center gap-2 text-sm text-[#E9CE7A] hover:text-[#FFF5D1] mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'सभी ऑनलाइन पूजाएं' : 'All Online Pujas'}
        </button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 overflow-hidden rounded-2xl temple-glass">
            <SafeImage
              src={puja.imageUrl}
              alt={lang === 'hi' ? puja.nameHi : puja.nameEn}
              className="h-full min-h-[320px] w-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl temple-glass p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#C9BFA7]">
                <span>{lang === 'hi' ? 'वैदिक अनुष्ठान' : 'Sacred Vedic Ritual'}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {puja.durationHours}
                </span>
              </div>

              <h1 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
                {lang === 'hi' ? puja.nameHi : puja.nameEn}
              </h1>
              <p className="text-sm text-[#E9CE7A]">{lang === 'hi' ? puja.nameEn : puja.nameHi}</p>
              <p className="text-sm leading-relaxed text-[#E3DAC5] sm:text-base">
                {lang === 'hi' ? puja.descriptionHi : puja.descriptionEn}
              </p>

              <div className="pt-4 border-t border-[#D4AF37]/20">
                <h2 className="font-display text-xl font-semibold text-[#FFF8E7] mb-3">
                  {lang === 'hi' ? 'लाभ एवं उद्देश्य' : 'Benefits & Purpose'}
                </h2>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#E3DAC5]">
                      <CheckCircle2 className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#D4AF37]/20">
                <h2 className="font-display text-xl font-semibold text-[#FFF8E7] mb-2">
                  {lang === 'hi' ? 'आवश्यक पूजन सामग्री' : 'Required Samagri'}
                </h2>
                <p className="text-sm leading-relaxed text-[#C9BFA7]">
                  {lang === 'hi' ? puja.samagriHi : puja.samagriEn}
                </p>
              </div>

              {dates.length > 0 && (
                <div className="pt-4 border-t border-[#D4AF37]/20">
                  <h2 className="font-display text-xl font-semibold text-[#FFF8E7] mb-2 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#D4AF37]" />
                    {lang === 'hi' ? 'उपलब्ध शुभ तिथियां' : 'Available Booking Dates'}
                  </h2>
                  <div className="flex flex-wrap gap-2 text-xs font-mono text-[#E9CE7A]">
                    {dates.map((dt) => (
                      <span
                        key={dt}
                        className="rounded-md border border-[#D4AF37]/30 bg-[#0D1530]/60 px-2.5 py-1 tabular-nums"
                      >
                        {dt}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-[#D4AF37]/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'संपूर्ण पूजा शुल्क' : 'Booking Amount'}</p>
                <p className="font-mono text-2xl font-bold text-[#E9CE7A] tabular-nums">
                  ₹{puja.priceInr.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'book-puja', preselectId: puja.id })}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] transition-colors whitespace-nowrap"
                >
                  {lang === 'hi' ? 'अभी बुक करें' : 'Book Now'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/35 bg-emerald-950/35 px-4 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-900/45 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  {lang === 'hi' ? 'व्हाट्सएप पूछताछ' : 'WhatsApp'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const q = query.trim().toLowerCase();
  const filtered = pujas.filter((p) => {
    const matchCat = category === 'all' || p.category === category;
    const matchQ =
      !q ||
      p.nameHi.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.shortDescEn.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#E9CE7A]">
            {lang === 'hi' ? 'ऑनलाइन पूजा बुकिंग प्रणाली' : 'Online Puja Booking'}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-[#FFF8E7] sm:text-5xl">
            {lang === 'hi' ? 'प्रामाणिक वैदिक पूजाएं एवं अनुष्ठान' : 'Sacred Vedic Pujas & Anushthans'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#C9BFA7] sm:text-base">
            {lang === 'hi'
              ? 'आपके नाम और गोत्र के संकल्प के साथ योग्य आचार्यों द्वारा मंदिर या आपके गृह पर विधिपूर्वक पूजा।'
              : 'Book 20 authentic rituals including Rudrabhishek, Maha Mrityunjaya Jaap, Navgrah Shanti, Griha Pravesh, and customized anushthans.'}
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9BFA7]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'पूजा खोजें...' : 'Search pujas...'}
            className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0D1530]/80 py-2.5 pl-9 pr-3 text-sm text-[#F7F1E3] placeholder:text-[#C9BFA7]/60 focus:border-[#E9CE7A] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {PUJA_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat.id
                ? 'bg-[#D4AF37] text-[#070C1D]'
                : 'border border-[#D4AF37]/25 bg-[#0D1530]/60 text-[#E3DAC5] hover:border-[#D4AF37]/50'
            }`}
          >
            {lang === 'hi' ? cat.hi : cat.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((puja) => (
          <article
            key={puja.id}
            className="group flex flex-col overflow-hidden rounded-xl temple-glass temple-glass-hover"
          >
            <div
              onClick={() => navigate({ page: 'puja-detail', slug: puja.slug })}
              className="aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#0D1530]"
            >
              <SafeImage
                src={puja.imageUrl}
                alt={lang === 'hi' ? puja.nameHi : puja.nameEn}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-xs text-[#C9BFA7] mb-1.5">
                  {puja.durationHours}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{lang === 'hi' ? puja.nameEn : puja.nameHi}</span>
                </p>
                <h2
                  onClick={() => navigate({ page: 'puja-detail', slug: puja.slug })}
                  className="cursor-pointer font-display text-2xl font-semibold text-[#FFF8E7] group-hover:text-[#E9CE7A] transition-colors"
                >
                  {lang === 'hi' ? puja.nameHi : puja.nameEn}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#C9BFA7] line-clamp-2">
                  {lang === 'hi' ? puja.shortDescHi : puja.shortDescEn}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#D4AF37]/15 pt-4 gap-3">
                <span className="font-mono text-base font-semibold text-[#E9CE7A] tabular-nums">
                  ₹{puja.priceInr.toLocaleString('en-IN')}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'puja-detail', slug: puja.slug })}
                    className="rounded-lg border border-[#D4AF37]/30 px-3 py-1.5 text-xs font-medium text-[#F7F1E3] hover:border-[#E9CE7A] whitespace-nowrap"
                  >
                    {lang === 'hi' ? 'विवरण' : 'Details'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'book-puja', preselectId: puja.id })}
                    className="rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#070C1D] hover:bg-[#E9CE7A] whitespace-nowrap"
                  >
                    {lang === 'hi' ? 'बुक करें' : 'Book Now'}
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
