import React, { useState } from 'react';
import { Phone, Mail, Clock, MessageCircle, MapPin, CheckCircle2 } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppUrl } from '../lib/constants.ts';
import type { Lang } from '../types.ts';

interface ContactPageProps {
  lang: Lang;
  settings: Record<string, string>;
}

export function ContactPage({ lang, settings }: ContactPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const mapsUrl =
    settings['google_maps_embed_url'] ||
    'https://www.google.com/maps?q=Mahakaleshwar+Temple+Ujjain+Madhya+Pradesh&output=embed';

  const waUrl = buildWhatsAppUrl(
    lang === 'hi'
      ? 'नमस्ते ShubhSankalpSewa जी, मैं आपसे संपर्क करना चाहता/चाहती हूँ।'
      : 'Namaste ShubhSankalpSewa, I would like to get in touch.'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSent(false);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject: subject || 'General Enquiry', message }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#E9CE7A]">
          {lang === 'hi' ? 'सीधा संपर्क' : 'Get In Touch'}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#FFF8E7] sm:text-5xl">
          {lang === 'hi' ? 'ShubhSankalpSewa से संपर्क करें' : 'Contact ShubhSankalpSewa'}
        </h1>
        <p className="mt-2 text-sm text-[#C9BFA7]">
          {lang === 'hi'
            ? 'परामर्श, ऑनलाइन पूजा मुहूर्त या किसी भी प्रश्न के लिए कॉल, व्हाट्सएप अथवा संदेश भेजें।'
            : 'Reach out via phone, WhatsApp, or the form below for consultations and puja bookings.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl temple-glass p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'संपर्क नंबर' : 'Phone Number'}</p>
                <a href={`tel:+91${BUSINESS_INFO.phone}`} className="font-mono text-lg font-semibold text-[#FFF8E7] hover:text-[#E9CE7A] tabular-nums">
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'व्हाट्सएप सहायता' : 'WhatsApp Number'}</p>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-lg font-semibold text-emerald-300 hover:underline tabular-nums">
                  {BUSINESS_INFO.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'ईमेल' : 'Email'}</p>
                <a href={`mailto:${BUSINESS_INFO.email}`} className="text-sm text-[#FFF8E7] hover:text-[#E9CE7A]">
                  {BUSINESS_INFO.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'कार्य समय' : 'Business Timings'}</p>
                <p className="text-sm text-[#FFF8E7]">
                  {lang === 'hi'
                    ? settings['business_timings_hi'] || BUSINESS_INFO.timingsHi
                    : settings['business_timings_en'] || BUSINESS_INFO.timingsEn}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'स्थान' : 'Location'}</p>
                <p className="text-sm text-[#FFF8E7]">
                  {lang === 'hi' ? BUSINESS_INFO.addressHi : BUSINESS_INFO.addressEn}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl temple-glass aspect-[16/10]">
            <iframe
              title="ShubhSankalpSewa Location Map"
              src={mapsUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0 grayscale-[25%] contrast-[1.05]"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 rounded-2xl temple-glass p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#FFF8E7]">
            {lang === 'hi' ? 'संदेश भेजें' : 'Send an Enquiry'}
          </h2>

          {error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-4 py-2.5 text-sm text-rose-200">{error}</p>
          )}
          {sent && (
            <p className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {lang === 'hi'
                ? 'आपका संदेश प्राप्त हो गया है। हमारी टीम शीघ्र संपर्क करेगी।'
                : 'Your message has been received. Our team will contact you shortly.'}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'आपका नाम *' : 'Full Name *'}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'मोबाइल नंबर *' : 'Phone Number *'}</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 font-mono text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'ईमेल *' : 'Email *'}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'विषय' : 'Subject'}</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'संदेश *' : 'Message *'}</label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] disabled:opacity-60 transition-colors"
          >
            {loading ? (lang === 'hi' ? 'भेजा जा रहा है...' : 'Sending...') : lang === 'hi' ? 'संदेश भेजें' : 'Send Message'}
          </button>
        </form>
      </div>
    </main>
  );
}
