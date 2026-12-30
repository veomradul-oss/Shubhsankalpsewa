import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import type { Lang } from '../types.ts';
import type { PanchangLocation, PanchangResult } from '../lib/panchang.ts';

interface PanchangPageProps {
  lang: Lang;
}

export function PanchangPage({ lang }: PanchangPageProps) {
  const todayIst = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const [date, setDate] = useState(todayIst);
  const [cityId, setCityId] = useState('ujjain');
  const [cities, setCities] = useState<PanchangLocation[]>([]);
  const [data, setData] = useState<PanchangResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`/api/panchang?date=${encodeURIComponent(date)}&city=${encodeURIComponent(cityId)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Panchang');
        return res.json();
      })
      .then((json) => {
        setData(json.panchang);
        setCities(json.cities || []);
      })
      .catch(() => {
        setError(lang === 'hi' ? 'पंचांग गणना लोड करने में त्रुटि हुई।' : 'Unable to compute Panchang right now.');
      })
      .finally(() => setLoading(false));
  }, [date, cityId, lang]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#E9CE7A]">
            {lang === 'hi' ? 'वास्तविक खगोलीय गणना · लाहिड़ी अयनांश' : 'Real Astronomical Ephemeris · Lahiri Ayanamsa'}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-[#FFF8E7] sm:text-5xl">
            {lang === 'hi' ? 'दैनिक वैदिक पंचांग' : 'Daily Vedic Panchang'}
          </h1>
          <p className="mt-2 text-sm text-[#C9BFA7]">
            {lang === 'hi'
              ? 'अपने शहर और तिथि के अनुसार सटीक तिथि, वार, नक्षत्र, योग, करण, राहुकाल एवं अभिजित मुहूर्त जानें।'
              : 'Location-accurate sunrise, sunset, Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, and Abhijit Muhurat.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#0D1530]/80 px-3 py-2 text-sm">
            <MapPin className="h-4 w-4 text-[#D4AF37]" />
            <select
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              className="bg-transparent text-[#F7F1E3] focus:outline-none"
            >
              {(cities.length ? cities : [{ id: 'ujjain', nameHi: 'उज्जैन (म.प्र.)', nameEn: 'Ujjain, MP' }]).map((c) => (
                <option key={c.id} value={c.id} className="bg-[#0D1530] text-[#F7F1E3]">
                  {lang === 'hi' ? c.nameHi : c.nameEn}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#0D1530]/80 px-3 py-2 text-sm">
            <Calendar className="h-4 w-4 text-[#D4AF37]" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent font-mono text-xs text-[#F7F1E3] focus:outline-none [color-scheme:dark]"
            />
          </label>
        </div>
      </div>

      {loading && (
        <div className="rounded-2xl temple-glass p-12 text-center text-sm text-[#C9BFA7]">
          {lang === 'hi' ? 'खगोलीय पंचांग गणना जारी है...' : 'Computing astronomical positions...'}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-6 text-sm text-rose-200">
          {error}
        </div>
      )}

      {data && !loading && (
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="grid grid-cols-1 gap-6 rounded-2xl temple-glass p-6 sm:p-8 md:grid-cols-3">
            <div>
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'वार एवं पक्ष' : 'Day & Paksha'}</p>
              <p className="mt-1 font-display text-3xl font-bold text-[#E9CE7A]">
                {lang === 'hi' ? data.vaar.hi : data.vaar.en}
              </p>
              <p className="mt-1 text-sm text-[#F7F1E3]">
                {lang === 'hi' ? data.paksha.hi : data.paksha.en} · {data.date}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'सूर्य / चंद्र राशि' : 'Sun & Moon Sign'}</p>
              <p className="mt-1.5 text-sm text-[#F7F1E3]">
                <Sun className="inline h-4 w-4 text-[#E9CE7A] mr-1.5" />
                {lang === 'hi' ? data.sunRashi.hi : data.sunRashi.en}
              </p>
              <p className="mt-1.5 text-sm text-[#F7F1E3]">
                <Moon className="inline h-4 w-4 text-[#E9CE7A] mr-1.5" />
                {lang === 'hi' ? data.moonRashi.hi : data.moonRashi.en}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[#C9BFA7] flex items-center gap-1"><Sunrise className="h-3.5 w-3.5 text-[#E9CE7A]" /> {lang === 'hi' ? 'सूर्योदय' : 'Sunrise'}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#FFF8E7] tabular-nums">{data.sunrise}</p>
              </div>
              <div>
                <p className="text-[#C9BFA7] flex items-center gap-1"><Sunset className="h-3.5 w-3.5 text-[#E9CE7A]" /> {lang === 'hi' ? 'सूर्यास्त' : 'Sunset'}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#FFF8E7] tabular-nums">{data.sunset}</p>
              </div>
              <div>
                <p className="text-[#C9BFA7]">{lang === 'hi' ? 'चंद्रोदय' : 'Moonrise'}</p>
                <p className="mt-1 font-mono text-xs text-[#E3DAC5] tabular-nums">{data.moonrise}</p>
              </div>
              <div>
                <p className="text-[#C9BFA7]">{lang === 'hi' ? 'लाहिड़ी अयनांश' : 'Ayanamsa'}</p>
                <p className="mt-1 font-mono text-xs text-[#E3DAC5] tabular-nums">{data.ayanamsaDeg}</p>
              </div>
            </div>
          </div>

          {/* Core Five Limbs (Panchang) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl temple-glass p-5">
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'तिथि' : 'Tithi'}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#FFF8E7]">
                {lang === 'hi' ? data.tithi.hi : data.tithi.en}
              </p>
              <p className="mt-2 font-mono text-xs text-[#E9CE7A] tabular-nums">
                {lang === 'hi' ? `समाप्ति लगभग ${data.tithi.endsAt}` : `Until ~${data.tithi.endsAt}`}
              </p>
            </div>
            <div className="rounded-xl temple-glass p-5">
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'नक्षत्र' : 'Nakshatra'}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#FFF8E7]">
                {lang === 'hi' ? data.nakshatra.hi : data.nakshatra.en}
              </p>
              <p className="mt-2 font-mono text-xs text-[#E9CE7A] tabular-nums">
                Pada {data.nakshatra.pada} · {lang === 'hi' ? `लगभग ${data.nakshatra.endsAt}` : `Until ~${data.nakshatra.endsAt}`}
              </p>
            </div>
            <div className="rounded-xl temple-glass p-5">
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'योग' : 'Yoga'}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#FFF8E7]">
                {lang === 'hi' ? data.yoga.hi : data.yoga.en}
              </p>
              <p className="mt-2 font-mono text-xs text-[#E9CE7A] tabular-nums">
                {lang === 'hi' ? `समाप्ति लगभग ${data.yoga.endsAt}` : `Until ~${data.yoga.endsAt}`}
              </p>
            </div>
            <div className="rounded-xl temple-glass p-5">
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'करण' : 'Karana'}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#FFF8E7]">
                {lang === 'hi' ? data.karana.hi : data.karana.en}
              </p>
              <p className="mt-2 text-xs text-[#C9BFA7]">
                {lang === 'hi' ? 'सूर्योदय कालीन करण' : 'Active at sunrise'}
              </p>
            </div>
          </div>

          {/* Auspicious vs Inauspicious Windows */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl temple-glass p-6">
              <h2 className="font-display text-2xl font-semibold text-emerald-300 mb-4">
                {lang === 'hi' ? 'शुभ मुहूर्त' : 'Auspicious Timings (Shubh Muhurat)'}
              </h2>
              <div className="divide-y divide-[#D4AF37]/15 text-sm">
                <div className="flex justify-between py-3">
                  <span className="text-[#C9BFA7]">{lang === 'hi' ? 'ब्रह्म मुहूर्त' : 'Brahma Muhurat'}</span>
                  <span className="font-mono text-[#FFF8E7] tabular-nums">{data.brahmaMuhurat}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-[#C9BFA7]">{lang === 'hi' ? 'अभिजित मुहूर्त' : 'Abhijit Muhurat'}</span>
                  <span className="font-mono text-emerald-300 font-medium tabular-nums">{data.abhijitMuhurat}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-[#C9BFA7]">{lang === 'hi' ? 'अमृत बेला (अनुमानित)' : 'Amrit Kaal (Approx.)'}</span>
                  <span className="font-mono text-[#FFF8E7] tabular-nums">{data.amritKaal}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl temple-glass p-6">
              <h2 className="font-display text-2xl font-semibold text-amber-300 mb-4">
                {lang === 'hi' ? 'अशुभ एवं सावधानी समय' : 'Inauspicious Timings'}
              </h2>
              <div className="divide-y divide-[#D4AF37]/15 text-sm">
                <div className="flex justify-between py-3">
                  <span className="text-[#C9BFA7]">{lang === 'hi' ? 'राहुकाल' : 'Rahu Kaal'}</span>
                  <span className="font-mono text-rose-300 font-medium tabular-nums">{data.rahuKaal}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-[#C9BFA7]">{lang === 'hi' ? 'यमगंड काल' : 'Yamaganda'}</span>
                  <span className="font-mono text-[#FFF8E7] tabular-nums">{data.yamaganda}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-[#C9BFA7]">{lang === 'hi' ? 'गुलिक काल' : 'Gulika Kaal'}</span>
                  <span className="font-mono text-[#FFF8E7] tabular-nums">{data.gulikaKaal}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl temple-glass p-6 space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#FFF8E7] mb-2">
              {lang === 'hi' ? 'आज के लिए पंचांग मार्गदर्शन' : "Today's Muhurat Notes"}
            </h2>
            {data.shubhMuhuratNotes.map((n, i) => (
              <p key={i} className="text-sm leading-relaxed text-[#E3DAC5]">
                • {lang === 'hi' ? n.hi : n.en}
              </p>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
