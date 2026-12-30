import React from 'react';
import { Phone, Mail, Clock, MessageCircle, Globe, User, Shield } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppUrl } from '../lib/constants.ts';
import type { AppRoute, Lang, UserProfile } from '../types.ts';

interface FooterProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  navigate: (route: AppRoute) => void;
  userProfile: UserProfile | null;
  settings: Record<string, string>;
}

export function Footer({ lang, setLang, navigate, userProfile, settings }: FooterProps) {
  const defaultWa = buildWhatsAppUrl(
    lang === 'hi'
      ? 'नमस्ते ShubhSankalpSewa जी, मुझे ज्योतिष परामर्श / ऑनलाइन पूजा की जानकारी चाहिए।'
      : 'Namaste ShubhSankalpSewa, I would like information regarding Vedic astrology consultation / online puja.'
  );

  return (
    <>
      <footer className="mt-20 border-t border-[#D4AF37]/20 bg-[#050916] text-[#C9BFA7]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Column */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                className="font-display text-2xl font-bold text-[#E9CE7A]"
              >
                ShubhSankalpSewa
              </button>
              <p className="text-sm leading-relaxed text-[#C9BFA7]/90">
                {lang === 'hi'
                  ? 'आपके जीवन के हर शुभ संकल्प में हम आपके साथ हैं। प्रामाणिक वैदिक ज्योतिष, कुंडली विश्लेषण और ऑनलाइन पूजा सेवाएं।'
                  : 'Authentic Vedic astrology, Janam Kundli reading, accurate Panchang, and traditional online pujas by experienced Acharyas.'}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Globe className="h-4 w-4 text-[#D4AF37]" />
                <div className="inline-flex rounded-lg border border-[#D4AF37]/25 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setLang('hi')}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      lang === 'hi' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#C9BFA7] hover:text-[#F7F1E3]'
                    }`}
                  >
                    हिन्दी
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      lang === 'en' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#C9BFA7] hover:text-[#F7F1E3]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F7F1E3] mb-4">
                {lang === 'hi' ? 'प्रमुख सेवाएं' : 'Quick Links'}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { hi: 'वैदिक ज्योतिष सेवाएं', en: 'Vedic Astrology Services', target: { page: 'services' as const } },
                  { hi: 'ऑनलाइन पूजा बुकिंग', en: 'Online Puja Booking', target: { page: 'pujas' as const } },
                  { hi: 'कुंडली परामर्श बुक करें', en: 'Kundli Consultation', target: { page: 'consultation' as const } },
                  { hi: 'दैनिक पंचांग', en: 'Daily Panchang', target: { page: 'panchang' as const } },
                  { hi: 'उपाय एवं ज्योतिष ब्लॉग', en: 'Remedies & Blog', target: { page: 'blog' as const } },
                  { hi: 'संपर्क करें', en: 'Contact Us', target: { page: 'contact' as const } },
                ].map((link) => (
                  <li key={link.en}>
                    <button
                      type="button"
                      onClick={() => navigate(link.target)}
                      className="hover:text-[#E9CE7A] transition-colors text-left"
                    >
                      {lang === 'hi' ? link.hi : link.en}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account & Policies */}
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F7F1E3] mb-4">
                {lang === 'hi' ? 'खाता एवं नीतियां' : 'Account & Legal'}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'dashboard' })}
                    className="inline-flex items-center gap-2 text-[#E9CE7A] hover:text-[#FFF5D1] transition-colors"
                  >
                    <User className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'कस्टमर डैशबोर्ड' : 'Customer Dashboard'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin' })}
                    className="inline-flex items-center gap-2 hover:text-[#E9CE7A] transition-colors"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    {userProfile?.role === 'admin'
                      ? lang === 'hi'
                        ? 'एडमिन डैशबोर्ड'
                        : 'Admin Dashboard'
                      : lang === 'hi'
                      ? 'व्यवस्थापक लॉगिन'
                      : 'Admin Login'}
                  </button>
                </li>
                <li className="pt-2 border-t border-[#D4AF37]/10">
                  <button type="button" onClick={() => navigate({ page: 'legal', slug: 'privacy' })} className="hover:text-[#E9CE7A] transition-colors">
                    {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'legal', slug: 'terms' })} className="hover:text-[#E9CE7A] transition-colors">
                    {lang === 'hi' ? 'नियम एवं शर्तें' : 'Terms & Conditions'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'legal', slug: 'refund' })} className="hover:text-[#E9CE7A] transition-colors">
                    {lang === 'hi' ? 'रिफंड एवं रद्दीकरण' : 'Refund & Cancellation'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'legal', slug: 'disclaimer' })} className="hover:text-[#E9CE7A] transition-colors">
                    {lang === 'hi' ? 'अस्वीकरण' : 'Disclaimer'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'legal', slug: 'payment' })} className="hover:text-[#E9CE7A] transition-colors">
                    {lang === 'hi' ? 'भुगतान नीति' : 'Payment Policy'}
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F7F1E3] mb-4">
                {lang === 'hi' ? 'संपर्क सूत्र' : 'Contact Details'}
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <a href={`tel:+91${BUSINESS_INFO.phone}`} className="hover:text-[#E9CE7A] tabular-nums">
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageCircle className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <a href={defaultWa} target="_blank" rel="noopener noreferrer" className="hover:text-[#E9CE7A] tabular-nums">
                    WhatsApp: {BUSINESS_INFO.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <a href={`mailto:${BUSINESS_INFO.email}`} className="hover:text-[#E9CE7A] break-all">
                    {BUSINESS_INFO.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span>
                    {lang === 'hi'
                      ? settings['business_timings_hi'] || BUSINESS_INFO.timingsHi
                      : settings['business_timings_en'] || BUSINESS_INFO.timingsEn}
                  </span>
                </li>
              </ul>
              <div className="mt-4 pt-3 border-t border-[#D4AF37]/15 text-xs text-[#C9BFA7]/80">
                <span className="text-[#E9CE7A] font-medium">Official UPI: </span>
                <span className="font-mono">{BUSINESS_INFO.upiId}</span>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#D4AF37]/15 pt-6 text-xs text-[#C9BFA7]/70 sm:flex-row">
            <p>© {new Date().getFullYear()} ShubhSankalpSewa. {lang === 'hi' ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}</p>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-[#E9CE7A]">Sitemap</a>
              <span aria-hidden="true">·</span>
              <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:text-[#E9CE7A]">Robots.txt</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Click-to-Chat Icon on Every Page */}
      <a
        href={defaultWa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Consultation"
        className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-[#051B0C] shadow-lg shadow-black/40 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9CE7A]"
      >
        <MessageCircle className="h-6 w-6 fill-current" />
      </a>
    </>
  );
}
