import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { SafeImage } from '../components/MandalaArtwork.tsx';
import { buildWhatsAppUrl } from '../lib/constants.ts';
import type { AppRoute, Lang, ServiceItem } from '../types.ts';

interface ServicesPageProps {
  lang: Lang;
  services: ServiceItem[];
  detailSlug?: string;
  navigate: (route: AppRoute) => void;
}

const SERVICE_CATEGORIES = [
  { id: 'all', hi: 'सभी सेवाएं', en: 'All Services' },
  { id: 'kundli', hi: 'कुंडली विश्लेषण', en: 'Kundli & Dasha' },
  { id: 'dosh', hi: 'ग्रह दोष', en: 'Dosh Analysis' },
  { id: 'life', hi: 'विवाह व करियर', en: 'Life & Marriage' },
  { id: 'vastu', hi: 'वास्तु एवं अंक', en: 'Vastu & Numerology' },
];

export function ServicesPage({ lang, services, detailSlug, navigate }: ServicesPageProps) {
  const [category, setCategory] = useState('all');

  if (detailSlug) {
    const svc = services.find((s) => s.slug === detailSlug);
    if (!svc) {
      return (
        <main className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="font-display text-3xl text-[#FFF8E7]">
            {lang === 'hi' ? 'सेवा नहीं मिली' : 'Service not found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate({ page: 'services' })}
            className="mt-6 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070C1D]"
          >
            {lang === 'hi' ? 'सभी सेवाएं देखें' : 'Back to Services'}
          </button>
        </main>
      );
    }

    const benefits = (lang === 'hi' ? svc.benefitsHi : svc.benefitsEn)
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const waUrl = buildWhatsAppUrl(
      lang === 'hi'
        ? `नमस्ते ShubhSankalpSewa जी, मुझे "${svc.nameHi}" (शुल्क ₹${svc.priceInr}) के बारे में जानकारी व बुकिंग करनी है।`
        : `Namaste ShubhSankalpSewa, I would like to enquire about "${svc.nameEn}" (₹${svc.priceInr}).`
    );

    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate({ page: 'services' })}
          className="inline-flex items-center gap-2 text-sm text-[#E9CE7A] hover:text-[#FFF5D1] mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'सभी ज्योतिष सेवाएं' : 'All Vedic Services'}
        </button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 overflow-hidden rounded-2xl temple-glass">
            <SafeImage
              src={svc.imageUrl}
              alt={lang === 'hi' ? svc.nameHi : svc.nameEn}
              className="h-full min-h-[280px] w-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl temple-glass p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#C9BFA7]">
                <span>{lang === 'hi' ? 'वैदिक ज्योतिष परामर्श' : 'Vedic Astrology Consultation'}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {svc.durationMinutes} {lang === 'hi' ? 'मिनट' : 'Minutes'}
                </span>
              </div>

              <h1 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
                {lang === 'hi' ? svc.nameHi : svc.nameEn}
              </h1>
              <p className="text-sm text-[#E9CE7A]">
                {lang === 'hi' ? svc.nameEn : svc.nameHi}
              </p>

              <p className="text-sm leading-relaxed text-[#E3DAC5] sm:text-base">
                {lang === 'hi' ? svc.descriptionHi : svc.descriptionEn}
              </p>

              <div className="pt-4 border-t border-[#D4AF37]/20">
                <h2 className="font-display text-xl font-semibold text-[#FFF8E7] mb-3">
                  {lang === 'hi' ? 'इस परामर्श के प्रमुख लाभ' : 'Key Benefits'}
                </h2>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#E3DAC5]">
                      <CheckCircle2 className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-[#D4AF37]/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'परामर्श शुल्क' : 'Consultation Fee'}</p>
                <p className="font-mono text-2xl font-bold text-[#E9CE7A] tabular-nums">
                  ₹{svc.priceInr.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'consultation', preselectId: svc.id })}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] transition-colors whitespace-nowrap"
                >
                  {lang === 'hi' ? 'परामर्श बुक करें' : 'Book Consultation'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/35 bg-emerald-950/35 px-4 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-900/45 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  {lang === 'hi' ? 'व्हाट्सएप पूछताछ' : 'WhatsApp Enquiry'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const filtered =
    category === 'all' ? services : services.filter((s) => s.category === category);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-medium text-[#E9CE7A]">
          {lang === 'hi' ? 'वैदिक ज्योतिष सेवाएं' : 'Vedic Astrology Services'}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#FFF8E7] sm:text-5xl">
          {lang === 'hi'
            ? 'आपके जीवन की हर दुविधा का शास्त्रोक्त समाधान'
            : 'Authentic Astrology Guidance for Every Chapter'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C9BFA7] sm:text-base">
          {lang === 'hi'
            ? 'जन्म कुंडली विश्लेषण, विवाह मिलान, करियर, ग्रह दोष, महादशा, अंक ज्योतिष एवं वास्तु परामर्श।'
            : 'Explore all 18 specialized Vedic consultations including Kundli analysis, marriage matching, dosha evaluation, numerology, and Vastu.'}
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-8">
        {SERVICE_CATEGORIES.map((cat) => (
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
        {filtered.map((svc) => (
          <article
            key={svc.id}
            className="flex flex-col justify-between rounded-xl temple-glass temple-glass-hover p-6"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#C9BFA7] mb-2">
                <span>{lang === 'hi' ? svc.nameEn : svc.nameHi}</span>
                <span className="tabular-nums">{svc.durationMinutes} min</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#FFF8E7]">
                {lang === 'hi' ? svc.nameHi : svc.nameEn}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#C9BFA7]">
                {lang === 'hi' ? svc.shortDescHi : svc.shortDescEn}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#D4AF37]/15 pt-4 gap-3">
              <span className="font-mono text-base font-semibold text-[#E9CE7A] tabular-nums">
                ₹{svc.priceInr.toLocaleString('en-IN')}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'service-detail', slug: svc.slug })}
                  className="rounded-lg border border-[#D4AF37]/30 px-3 py-1.5 text-xs font-medium text-[#F7F1E3] hover:border-[#E9CE7A] whitespace-nowrap"
                >
                  {lang === 'hi' ? 'विवरण' : 'Details'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'consultation', preselectId: svc.id })}
                  className="rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#070C1D] hover:bg-[#E9CE7A] whitespace-nowrap"
                >
                  {lang === 'hi' ? 'बुक करें' : 'Book'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
