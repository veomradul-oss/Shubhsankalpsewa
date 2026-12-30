import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
  Calendar,
  BookOpen,
  Star,
} from 'lucide-react';
import { MandalaRing, SacredDivider, SafeImage } from '../components/MandalaArtwork.tsx';
import {
  BUSINESS_INFO,
  FAQS,
  GENERATED_IMAGES,
  buildWhatsAppUrl,
} from '../lib/constants.ts';
import type {
  AppRoute,
  Lang,
  PujaItem,
  ServiceItem,
  TestimonialItem,
} from '../types.ts';
import type { PanchangResult } from '../lib/panchang.ts';

interface HomePageProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  services: ServiceItem[];
  pujas: PujaItem[];
  testimonials: TestimonialItem[];
  settings: Record<string, string>;
  navigate: (route: AppRoute) => void;
}

export function HomePage({
  lang,
  setLang,
  services,
  pujas,
  testimonials,
  settings,
  navigate,
}: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [todayPanchang, setTodayPanchang] = useState<PanchangResult | null>(null);

  useEffect(() => {
    fetch('/api/panchang?city=ujjain')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.panchang) setTodayPanchang(d.panchang);
      })
      .catch(() => undefined);
  }, []);

  const heroHeading =
    lang === 'hi'
      ? settings['hero_heading_hi'] || 'आपके जीवन के हर शुभ संकल्प में हम आपके साथ हैं।'
      : settings['hero_heading_en'] || 'With you in every auspicious resolve of your life.';

  const heroSubheading =
    lang === 'hi'
      ? settings['hero_subheading_hi'] ||
        'प्रामाणिक वैदिक ज्योतिष, सटीक जन्म कुंडली विश्लेषण, अनुभवी आचार्यों द्वारा ऑनलाइन पूजा एवं सात्विक आध्यात्मिक समाधान।'
      : settings['hero_subheading_en'] ||
        'Authentic Vedic astrology, accurate Janam Kundli reading, online temple pujas by learned Acharyas, and grounded spiritual remedies.';

  const featuredServices = services.slice(0, 6);
  const popularPujas = pujas.filter((p) => p.isPopular).slice(0, 6);
  const waUrl = buildWhatsAppUrl(
    lang === 'hi'
      ? 'नमस्ते ShubhSankalpSewa जी, मुझे कुंडली परामर्श / ऑनलाइन पूजा बुक करनी है।'
      : 'Namaste ShubhSankalpSewa, I would like to book a Kundli consultation or online puja.'
  );

  return (
    <main>
      {/* Hero Banner */}
      <section className="relative isolate overflow-hidden border-b border-[#D4AF37]/20">
        <div className="absolute inset-0 -z-20">
          <SafeImage
            src={GENERATED_IMAGES.heroTemple}
            alt="Sacred Indian Vedic temple courtyard illuminated by golden diyas under twilight sky"
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070C1D]/95 via-[#0B1128]/78 to-[#1F1238]/68" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070C1D] via-transparent to-[#070C1D]/45" />
        </div>

        <MandalaRing className="pointer-events-none absolute -right-24 top-1/2 -z-10 h-[520px] w-[520px] -translate-y-1/2 text-[#D4AF37]/30 hidden md:block" />

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#E9CE7A]">
              <span>{lang === 'hi' ? 'वैदिक ज्योतिष एवं अनुष्ठान केंद्र' : 'Vedic Astrology & Puja Sanctuary'}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
                className="underline decoration-[#D4AF37]/50 underline-offset-4 hover:text-[#FFF5D1] transition-colors"
              >
                {lang === 'hi' ? 'Read in English' : 'हिन्दी में पढ़ें'}
              </button>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.15] tracking-tight text-[#FFF8E7] sm:text-5xl lg:text-[3.6rem]">
              {heroHeading}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#E3DAC5]/90 sm:text-lg">
              {heroSubheading}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'consultation' })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070C1D] transition-colors hover:bg-[#E9CE7A] whitespace-nowrap"
              >
                {lang === 'hi' ? 'कुंडली परामर्श बुक करें' : 'Book Kundli Consultation'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'pujas' })}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#0D1530]/65 px-6 py-3 text-sm font-medium text-[#F7F1E3] backdrop-blur-sm transition-colors hover:border-[#E9CE7A] hover:bg-[#D4AF37]/15 whitespace-nowrap"
              >
                {lang === 'hi' ? 'ऑनलाइन पूजा बुक करें' : 'Book Online Puja'}
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/35 bg-emerald-950/35 px-5 py-3 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-900/45 whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                {lang === 'hi' ? 'व्हाट्सएप परामर्श' : 'WhatsApp Consultation'}
              </a>
            </div>
          </div>

          {/* Live Daily Panchang Summary Strip (Full Width below hero text) */}
          {todayPanchang && (
            <div className="mt-14 grid grid-cols-2 gap-4 rounded-xl temple-glass p-4 sm:grid-cols-4 sm:p-5 lg:grid-cols-5">
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'आज का पंचांग (उज्जैन)' : "Today's Panchang (Ujjain)"}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#E9CE7A]">{lang === 'hi' ? todayPanchang.vaar.hi : todayPanchang.vaar.en}</p>
              </div>
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'तिथि' : 'Tithi'}</p>
                <p className="mt-1 text-sm font-medium text-[#F7F1E3]">{lang === 'hi' ? todayPanchang.tithi.hi : todayPanchang.tithi.en}</p>
              </div>
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'नक्षत्र' : 'Nakshatra'}</p>
                <p className="mt-1 text-sm font-medium text-[#F7F1E3]">{lang === 'hi' ? todayPanchang.nakshatra.hi : todayPanchang.nakshatra.en}</p>
              </div>
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'अभिजित मुहूर्त' : 'Abhijit Muhurat'}</p>
                <p className="mt-1 font-mono text-xs text-emerald-300 tabular-nums">{todayPanchang.abhijitMuhurat}</p>
              </div>
              <div className="col-span-2 flex items-center sm:col-span-4 lg:col-span-1 lg:justify-end">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'panchang' })}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E9CE7A] hover:text-[#FFF5D1] whitespace-nowrap"
                >
                  {lang === 'hi' ? 'संपूर्ण पंचांग देखें' : 'View Full Panchang'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Trust Metrics Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 border-b border-[#D4AF37]/15 pb-12 lg:grid-cols-4">
          {[
            { num: '18+', hi: 'वैदिक ज्योतिष सेवाएं', en: 'Vedic Astrology Services' },
            { num: '20+', hi: 'प्रामाणिक ऑनलाइन पूजाएं', en: 'Authentic Online Pujas' },
            { num: '100%', hi: 'सत्यापित UPI भुगतान प्रक्रिया', en: 'Verified UPI Payment Flow' },
            { num: '7 AM – 9 PM', hi: 'प्रतिदिन आचार्य मार्गदर्शन', en: 'Daily Pandit Ji Support' },
          ].map((stat) => (
            <div key={stat.en} className="space-y-1">
              <p className="font-display text-3xl font-bold text-[#E9CE7A] tabular-nums sm:text-4xl">
                {stat.num}
              </p>
              <p className="text-xs text-[#C9BFA7] sm:text-sm">
                {lang === 'hi' ? stat.hi : stat.en}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Vedic Astrology Services */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E9CE7A]">
              {lang === 'hi' ? 'हमारी प्रमुख सेवाएं' : 'Our Vedic Services'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
              {lang === 'hi' ? 'वैदिक ज्योतिष एवं कुंडली परामर्श' : 'Vedic Astrology & Kundli Guidance'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'services' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E9CE7A] hover:text-[#FFF5D1] whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? `सभी ${services.length} सेवाएं देखें` : `View All ${services.length} Services`}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((svc, idx) => (
            <article
              key={svc.id}
              onClick={() => navigate({ page: 'service-detail', slug: svc.slug })}
              className="group cursor-pointer rounded-xl temple-glass temple-glass-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#C9BFA7] mb-3">
                  <span>{String(idx + 1).padStart(2, '0')}. {lang === 'hi' ? svc.category === 'dosh' ? 'दोष विश्लेषण' : svc.category === 'vastu' ? 'वास्तु / अंक' : 'कुंडली परामर्श' : svc.category.toUpperCase()}</span>
                  <span className="tabular-nums">{svc.durationMinutes} min</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#FFF8E7] group-hover:text-[#E9CE7A] transition-colors">
                  {lang === 'hi' ? svc.nameHi : svc.nameEn}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C9BFA7]">
                  {lang === 'hi' ? svc.shortDescHi : svc.shortDescEn}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[#D4AF37]/15 pt-4">
                <span className="font-mono text-base font-medium text-[#E9CE7A] tabular-nums">
                  ₹{svc.priceInr.toLocaleString('en-IN')}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F7F1E3] group-hover:text-[#E9CE7A]">
                  {lang === 'hi' ? 'विस्तार देखें' : 'View Details'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <SacredDivider className="mx-auto max-w-4xl px-4 my-14" />

      {/* Popular Pujas Section */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E9CE7A]">
              {lang === 'hi' ? 'शुभ वैदिक अनुष्ठान' : 'Sacred Temple Rituals'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
              {lang === 'hi' ? 'लोकप्रिय ऑनलाइन पूजाएं' : 'Popular Online Pujas'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'pujas' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E9CE7A] hover:text-[#FFF5D1] whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? `सभी ${pujas.length} पूजाएं देखें` : `View All ${pujas.length} Pujas`}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popularPujas.map((puja) => (
            <article
              key={puja.id}
              onClick={() => navigate({ page: 'puja-detail', slug: puja.slug })}
              className="group cursor-pointer overflow-hidden rounded-xl temple-glass temple-glass-hover flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#0D1530]">
                <SafeImage
                  src={puja.imageUrl}
                  alt={lang === 'hi' ? puja.nameHi : puja.nameEn}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs text-[#C9BFA7] mb-1.5">{puja.durationHours}</p>
                  <h3 className="font-display text-2xl font-semibold text-[#FFF8E7] group-hover:text-[#E9CE7A] transition-colors">
                    {lang === 'hi' ? puja.nameHi : puja.nameEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C9BFA7] line-clamp-2">
                    {lang === 'hi' ? puja.shortDescHi : puja.shortDescEn}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#D4AF37]/15 pt-4">
                  <span className="font-mono text-base font-medium text-[#E9CE7A] tabular-nums">
                    ₹{puja.priceInr.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-[#D4AF37] group-hover:text-[#FFF5D1]">
                    {lang === 'hi' ? 'बुक करें →' : 'Book Now →'}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#E9CE7A]">
            {lang === 'hi' ? 'हम पर विश्वास क्यों करें' : 'Why Choose ShubhSankalpSewa'}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
            {lang === 'hi' ? 'शास्त्रोक्त परंपरा और आधुनिक पारदर्शिता' : 'Scriptural Purity Meets Modern Transparency'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Sparkles,
              titleHi: 'अनुभवी वैदिक आचार्य',
              titleEn: 'Learned Vedic Acharyas',
              descHi: 'पाराशरी, जैमिनी व उज्जैन परंपरा के विद्वान ब्राह्मणों द्वारा सटीक विश्लेषण एवं शुद्ध मंत्रोच्चार।',
              descEn: 'Consultations and rituals conducted by scholars trained in classical Parashari and temple traditions.',
            },
            {
              icon: ShieldCheck,
              titleHi: 'पारदर्शी सत्यापित भुगतान',
              titleEn: 'Verified UPI Payments',
              descHi: 'हर बुकिंग का अद्वितीय UPI QR कोड। बैंक सत्यापन के उपरांत ही भुगतान की पुष्टि की जाती है।',
              descEn: 'Unique QR per booking. Status remains Verification Pending until confirmed by server-side reconciliation.',
            },
            {
              icon: Sun,
              titleHi: 'सटीक खगोलीय पंचांग',
              titleEn: 'True Astronomical Panchang',
              descHi: 'लाहिड़ी अयनांश व आपके शहर के सूर्योदय के अनुसार वास्तविक तिथि, नक्षत्र व मुहूर्त गणना।',
              descEn: 'Computed dynamically from real ephemeris data using Lahiri Ayanamsa for your city.',
            },
            {
              icon: Calendar,
              titleHi: 'संकल्प व व्यक्तिगत रिपोर्ट',
              titleEn: 'Personal Sankalp & Reports',
              descHi: 'आपके नाम-गोत्र से संकल्प, व्हाट्सएप अपडेट और कस्टमर डैशबोर्ड पर सुरक्षित रिपोर्ट डाउनलोड।',
              descEn: 'Named Sankalp rituals, WhatsApp updates, and secure downloadable reports inside your dashboard.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.titleEn} className="border-t border-[#D4AF37]/30 pt-5 space-y-2.5">
                <Icon className="h-5 w-5 text-[#E9CE7A]" />
                <h3 className="font-display text-xl font-semibold text-[#FFF8E7]">
                  {lang === 'hi' ? item.titleHi : item.titleEn}
                </h3>
                <p className="text-sm leading-relaxed text-[#C9BFA7]">
                  {lang === 'hi' ? item.descHi : item.descEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="border-y border-[#D4AF37]/15 bg-[#0A1026]/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-[#E9CE7A]">
              {lang === 'hi' ? 'श्रद्धालुओं के अनुभव' : 'Client Stories'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
              {lang === 'hi' ? 'देश-विदेश के परिवारों का विश्वास' : 'Trusted by Families Across India'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 6).map((t) => (
              <figure key={t.id} className="rounded-xl temple-glass p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-[#E9CE7A] mb-3" aria-label={`${t.rating} stars`}>
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-sm leading-relaxed text-[#E7E0CF]">
                    “{lang === 'hi' ? t.quoteHi : t.quoteEn}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 border-t border-[#D4AF37]/15 pt-4 text-xs text-[#C9BFA7]">
                  <span className="font-semibold text-[#FFF8E7]">{t.name}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{t.city}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="text-[#E9CE7A]/90">{t.serviceName}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-medium text-[#E9CE7A]">
            {lang === 'hi' ? 'सामान्य प्रश्न' : 'Frequently Asked Questions'}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
            {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Helpful Answers Before You Book'}
          </h2>
        </div>

        <div className="divide-y divide-[#D4AF37]/20 border-y border-[#D4AF37]/20">
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-xl font-semibold text-[#FFF8E7]">
                    {lang === 'hi' ? faq.qHi : faq.qEn}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#E9CE7A] transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-3 text-sm leading-relaxed text-[#C9BFA7] pr-6">
                    {lang === 'hi' ? faq.aHi : faq.aEn}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Contact Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl temple-glass p-8 sm:p-12 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
              {lang === 'hi' ? 'आज ही अपने शुभ संकल्प की शुरुआत करें' : 'Begin Your Auspicious Sankalp Today'}
            </h2>
            <p className="text-sm leading-relaxed text-[#C9BFA7] sm:text-base">
              {lang === 'hi'
                ? 'किसी भी पूजा, मुहूर्त या कुंडली विश्लेषण के लिए सीधे कॉल या व्हाट्सएप करें। हमारे आचार्य प्रतिदिन उपलब्ध हैं।'
                : 'Call or WhatsApp directly for Kundli analysis, muhurat guidance, or personalized Vedic rituals.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:+91${BUSINESS_INFO.phone}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] transition-colors whitespace-nowrap"
            >
              <Phone className="h-4 w-4" />
              {BUSINESS_INFO.phone}
            </a>
            <button
              type="button"
              onClick={() => navigate({ page: 'blog' })}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 px-5 py-3 text-sm font-medium text-[#F7F1E3] hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 text-[#E9CE7A]" />
              {lang === 'hi' ? 'ज्योतिष ब्लॉग' : 'Read Blog'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
