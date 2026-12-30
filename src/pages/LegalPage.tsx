import React from 'react';
import { LEGAL_DOCS } from '../lib/constants.ts';
import type { AppRoute, Lang } from '../types.ts';

interface LegalPageProps {
  lang: Lang;
  slug?: string;
  navigate: (route: AppRoute) => void;
}

const KEYS: (keyof typeof LEGAL_DOCS)[] = [
  'privacy',
  'terms',
  'refund',
  'disclaimer',
  'payment',
];

export function LegalPage({ lang, slug, navigate }: LegalPageProps) {
  const activeKey: keyof typeof LEGAL_DOCS =
    slug && KEYS.includes(slug as keyof typeof LEGAL_DOCS)
      ? (slug as keyof typeof LEGAL_DOCS)
      : 'privacy';
  const doc = LEGAL_DOCS[activeKey];

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-2 mb-8">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => navigate({ page: 'legal', slug: k })}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              activeKey === k
                ? 'bg-[#D4AF37] text-[#070C1D]'
                : 'border border-[#D4AF37]/25 text-[#E3DAC5] hover:border-[#D4AF37]/50'
            }`}
          >
            {lang === 'hi' ? LEGAL_DOCS[k].titleHi.split(' (')[0] : LEGAL_DOCS[k].titleEn}
          </button>
        ))}
      </div>

      <article className="rounded-2xl temple-glass p-6 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
          {lang === 'hi' ? doc.titleHi : doc.titleEn}
        </h1>
        <p className="text-xs text-[#C9BFA7]">
          {lang === 'hi' ? 'अंतिम अद्यतन: दिसंबर 2026 · ShubhSankalpSewa' : 'Last updated: December 2026 · ShubhSankalpSewa'}
        </p>
        <div className="border-t border-[#D4AF37]/20 pt-6 whitespace-pre-line text-sm leading-relaxed text-[#E3DAC5] sm:text-base">
          {lang === 'hi' ? doc.bodyHi : doc.bodyEn}
        </div>
      </article>
    </main>
  );
}
