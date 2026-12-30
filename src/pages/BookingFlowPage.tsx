import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Upload,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import { PaymentStatusText, BookingStatusText } from '../components/MandalaArtwork.tsx';
import { BUSINESS_INFO } from '../lib/constants.ts';
import { optionalAuthFetch } from '../lib/firebase.ts';
import type {
  AppRoute,
  BookingItem,
  Lang,
  PujaItem,
  ServiceItem,
  SlotItem,
  UserProfile,
} from '../types.ts';

interface BookingFlowPageProps {
  lang: Lang;
  mode: 'puja' | 'consultation' | 'status';
  pujas: PujaItem[];
  services: ServiceItem[];
  slots: SlotItem[];
  preselectId?: number;
  initialBookingCode?: string;
  initialAccessToken?: string;
  userProfile: UserProfile | null;
  gatewayConfigured: boolean;
  navigate: (route: AppRoute) => void;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function BookingFlowPage({
  lang,
  mode,
  pujas,
  services,
  slots,
  preselectId,
  initialBookingCode,
  initialAccessToken,
  userProfile,
  gatewayConfigured,
  navigate,
}: BookingFlowPageProps) {
  const defaultDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [selectedPujaId, setSelectedPujaId] = useState<number>(
    preselectId && mode === 'puja' ? preselectId : pujas[0]?.id || 0
  );
  const [selectedServiceId, setSelectedServiceId] = useState<number>(
    preselectId && mode === 'consultation' ? preselectId : services[0]?.id || 0
  );
  const [customerName, setCustomerName] = useState(userProfile?.fullName || '');
  const [mobile, setMobile] = useState(userProfile?.phone || '');
  const [whatsapp, setWhatsapp] = useState(userProfile?.whatsapp || '');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [dateOfBirth, setDateOfBirth] = useState(userProfile?.dateOfBirth || '');
  const [birthTime, setBirthTime] = useState(userProfile?.birthTime || '');
  const [birthPlace, setBirthPlace] = useState(userProfile?.birthPlace || '');
  const [gotra, setGotra] = useState(userProfile?.gotra || '');
  const [bookingDate, setBookingDate] = useState(defaultDate);
  const [bookingTime, setBookingTime] = useState(slots[1]?.slotTime || '09:00 AM');
  const [location, setLocation] = useState('Online / Temple Sankalp');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [kundliPdfName, setKundliPdfName] = useState('');
  const [kundliPdfData, setKundliPdfData] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Created booking + payment state
  const [activeBooking, setActiveBooking] = useState<BookingItem | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [accessToken, setAccessToken] = useState(initialAccessToken || '');
  const [loadingStatus, setLoadingStatus] = useState(false);

  // Payment Proof submission state
  const [upiRef, setUpiRef] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [screenshotData, setScreenshotData] = useState<string | null>(null);
  const [proofLoading, setProofLoading] = useState(false);
  const [proofMessage, setProofMessage] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    if (preselectId && mode === 'puja') setSelectedPujaId(preselectId);
    if (preselectId && mode === 'consultation') setSelectedServiceId(preselectId);
  }, [preselectId, mode]);

  useEffect(() => {
    if (userProfile) {
      if (!customerName && userProfile.fullName) setCustomerName(userProfile.fullName);
      if (!mobile && userProfile.phone) setMobile(userProfile.phone);
      if (!whatsapp && userProfile.whatsapp) setWhatsapp(userProfile.whatsapp);
      if (!email && userProfile.email) setEmail(userProfile.email);
      if (!dateOfBirth && userProfile.dateOfBirth) setDateOfBirth(userProfile.dateOfBirth);
      if (!birthTime && userProfile.birthTime) setBirthTime(userProfile.birthTime);
      if (!birthPlace && userProfile.birthPlace) setBirthPlace(userProfile.birthPlace);
      if (!gotra && userProfile.gotra) setGotra(userProfile.gotra);
    }
  }, [userProfile]);

  useEffect(() => {
    if (mode === 'status' && initialBookingCode) {
      setLoadingStatus(true);
      const tokenParam = initialAccessToken
        ? `?token=${encodeURIComponent(initialAccessToken)}`
        : '';
      optionalAuthFetch(`/api/bookings/${encodeURIComponent(initialBookingCode)}${tokenParam}`)
        .then(async (res) => {
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || 'Could not load booking');
          setActiveBooking(json.booking);
          setQrDataUrl(json.qrDataUrl || '');
          setUpiRef(json.booking?.upiRef || '');
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : 'Unable to load booking.');
        })
        .finally(() => setLoadingStatus(false));
    }
  }, [mode, initialBookingCode, initialAccessToken]);

  const currentPuja = pujas.find((p) => p.id === selectedPujaId);
  const currentService = services.find((s) => s.id === selectedServiceId);
  const displayAmount = mode === 'puja' ? currentPuja?.priceInr || 0 : currentService?.priceInr || 0;

  const handleKundliUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setError(lang === 'hi' ? 'कृपया केवल PDF फ़ाइल अपलोड करें।' : 'Please upload a PDF file only.');
      return;
    }
    if (file.size > 2.4 * 1024 * 1024) {
      setError(lang === 'hi' ? 'PDF फ़ाइल 2.4 MB से छोटी होनी चाहिए।' : 'PDF must be smaller than 2.4 MB.');
      return;
    }
    const url = await fileToDataUrl(file);
    setKundliPdfName(file.name);
    setKundliPdfData(url);
    setError('');
  };

  const handleScreenshotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError(lang === 'hi' ? 'कृपया PNG, JPG या WEBP इमेज अपलोड करें।' : 'Please upload PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 2.4 * 1024 * 1024) {
      setError(lang === 'hi' ? 'स्क्रीनशॉट 2.4 MB से छोटा होना चाहिए।' : 'Screenshot must be smaller than 2.4 MB.');
      return;
    }
    const url = await fileToDataUrl(file);
    setScreenshotName(file.name);
    setScreenshotData(url);
    setError('');
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        bookingType: mode === 'puja' ? 'puja' : 'consultation',
        pujaId: mode === 'puja' ? selectedPujaId : null,
        serviceId: mode === 'consultation' ? selectedServiceId : null,
        customerName,
        mobile,
        whatsapp: whatsapp || mobile,
        email,
        dateOfBirth,
        birthTime,
        birthPlace,
        gotra,
        bookingDate,
        bookingTime,
        location,
        specialInstructions,
        kundliPdfName,
        kundliPdfData,
      };
      const res = await optionalAuthFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Booking failed');
      setActiveBooking(json.booking);
      setQrDataUrl(json.qrDataUrl);
      setAccessToken(json.accessToken);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPaymentProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking) return;
    setError('');
    setProofMessage('');
    setProofLoading(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (accessToken) headers['X-Booking-Token'] = accessToken;
      const res = await optionalAuthFetch(
        `/api/bookings/${encodeURIComponent(activeBooking.bookingCode)}/payment-proof`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            upiRef: upiRef.trim(),
            paymentScreenshotName: screenshotName,
            paymentScreenshotData: screenshotData,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to submit payment proof.');
      setActiveBooking(json.booking);
      setProofMessage(
        lang === 'hi'
          ? 'आपका भुगतान संदर्भ सफलतापूर्वक जमा हो गया है। वर्तमान स्थिति: Payment Verification Pending। हमारी टीम सत्यापन कर व्हाट्सएप पर पुष्टि भेजेगी।'
          : json.message
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit payment details.');
    } finally {
      setProofLoading(false);
    }
  };

  const copyUpi = () => {
    navigator.clipboard?.writeText(BUSINESS_INFO.upiId).catch(() => undefined);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  if (loadingStatus) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center text-[#C9BFA7]">
        {lang === 'hi' ? 'बुकिंग विवरण लोड हो रहा है...' : 'Loading booking details...'}
      </main>
    );
  }

  // PAYMENT & CONFIRMATION VIEW
  if (activeBooking) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => {
            setActiveBooking(null);
            navigate({ page: 'home' });
          }}
          className="inline-flex items-center gap-2 text-sm text-[#E9CE7A] hover:text-[#FFF5D1] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'मुख्य पृष्ठ पर लौटें' : 'Back to Home'}
        </button>

        <div className="mb-8 space-y-2">
          <p className="text-xs font-medium text-[#E9CE7A]">
            {lang === 'hi' ? 'बुकिंग पंजीकृत · UPI भुगतान' : 'Booking Created · UPI Payment'}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
            {lang === 'hi' ? 'बुकिंग पुष्टि एवं सुरक्षित भुगतान' : 'Booking Summary & UPI Payment'}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#C9BFA7]">
            <span>
              ID: <strong className="font-mono text-[#E9CE7A]">{activeBooking.bookingCode}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'hi' ? 'भुगतान:' : 'Payment:'}{' '}
              <PaymentStatusText status={activeBooking.paymentStatus} lang={lang} />
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'hi' ? 'स्थिति:' : 'Status:'}{' '}
              <BookingStatusText status={activeBooking.bookingStatus} lang={lang} />
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Dynamic UPI QR Code Card */}
          <div className="lg:col-span-5 rounded-2xl temple-glass p-6 text-center space-y-5">
            <div>
              <p className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'व्यापारी नाम' : 'Merchant Name'}</p>
              <p className="font-display text-2xl font-bold text-[#FFF8E7]">
                {BUSINESS_INFO.merchantName}
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-[#E9CE7A] tabular-nums">
                ₹{activeBooking.amountInr.toLocaleString('en-IN')}
              </p>
            </div>

            {qrDataUrl && (
              <div className="mx-auto inline-block rounded-xl bg-[#FFFBF0] p-3 shadow-lg">
                <img
                  src={qrDataUrl}
                  alt={`UPI QR Code for ${activeBooking.bookingCode} amount INR ${activeBooking.amountInr}`}
                  className="h-56 w-56 object-contain"
                />
              </div>
            )}

            <div className="flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#070C1D]/70 px-3 py-2 text-xs">
              <span className="font-mono text-[#E9CE7A]">{BUSINESS_INFO.upiId}</span>
              <button
                type="button"
                onClick={copyUpi}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[#F7F1E3] hover:bg-[#D4AF37]/15"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedUpi ? (lang === 'hi' ? 'कॉपी हुआ' : 'Copied') : lang === 'hi' ? 'कॉपी' : 'Copy'}
              </button>
            </div>

            <a
              href={activeBooking.upiUri}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] transition-colors"
            >
              <Smartphone className="h-4 w-4" />
              {lang === 'hi' ? 'UPI ऐप से भुगतान करें' : 'Pay Using UPI'}
            </a>
            <p className="text-[11px] text-[#C9BFA7]/85">
              {lang === 'hi'
                ? 'Google Pay, PhonePe, Paytm, BHIM एवं सभी UPI ऐप समर्थित हैं।'
                : 'Supports Google Pay, PhonePe, Paytm, BHIM, and all UPI apps.'}
            </p>
          </div>

          {/* Right Column: Booking Summary + Proof Submission + WhatsApp */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl temple-glass p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#FFF8E7]">
                {lang === 'hi' ? 'बुकिंग विवरण' : 'Booking Details'}
              </h2>
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'चयनित सेवा / पूजा' : 'Selected Item'}</dt>
                  <dd className="text-[#FFF8E7] font-medium mt-0.5">{activeBooking.itemName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'ग्राहक नाम' : 'Customer Name'}</dt>
                  <dd className="text-[#FFF8E7] font-medium mt-0.5">{activeBooking.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'तिथि एवं समय' : 'Preferred Date & Time'}</dt>
                  <dd className="font-mono text-xs text-[#E9CE7A] mt-1 tabular-nums">
                    {activeBooking.bookingDate} · {activeBooking.bookingTime}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#C9BFA7]">{lang === 'hi' ? 'स्थान / माध्यम' : 'Location'}</dt>
                  <dd className="text-[#E3DAC5] mt-0.5">{activeBooking.location || 'Online / Temple Sankalp'}</dd>
                </div>
              </dl>

              <div className="rounded-lg border border-amber-400/25 bg-amber-950/20 p-3.5 text-xs leading-relaxed text-amber-100/90 flex gap-2.5">
                <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                <p>
                  {lang === 'hi'
                    ? 'सुरक्षा सूचना: UPI लिंक क्लिक करने या स्क्रीनशॉट अपलोड करने मात्र से भुगतान स्वतः "Verified" नहीं होता। बैंक सत्यापन के उपरांत ही हमारी टीम आपकी बुकिंग की पुष्टि करेगी।'
                    : gatewayConfigured
                    ? 'Automated payment webhook verification is enabled. Alternatively, submit your UTR reference below for manual reconciliation.'
                    : 'Important: Clicking Pay Using UPI or uploading a screenshot does not automatically mark payment as paid. Your booking stays "Payment Verification Pending" until verified server-side by our team.'}
                </p>
              </div>
            </div>

            {activeBooking.paymentStatus !== 'verified' && (
              <form onSubmit={handleSubmitPaymentProof} className="rounded-2xl temple-glass p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#FFF8E7]">
                  {lang === 'hi' ? 'भुगतान संदर्भ / स्क्रीनशॉट जमा करें' : 'Submit Payment Reference / Screenshot'}
                </h2>

                {error && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-4 py-2.5 text-xs text-rose-200">
                    {error}
                  </p>
                )}
                {proofMessage && (
                  <p className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-4 py-2.5 text-xs text-emerald-200 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{proofMessage}</span>
                  </p>
                )}

                <div>
                  <label className="block text-xs text-[#C9BFA7] mb-1.5">
                    {lang === 'hi' ? 'UPI ट्रांजैक्शन आईडी / UTR नंबर' : 'UPI Transaction ID / UTR Number'}
                  </label>
                  <input
                    type="text"
                    value={upiRef}
                    onChange={(e) => setUpiRef(e.target.value)}
                    placeholder="e.g. 436512894510"
                    className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 font-mono text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#C9BFA7] mb-1.5">
                    {lang === 'hi' ? 'भुगतान स्क्रीनशॉट अपलोड करें (वैकल्पिक, PNG/JPG)' : 'Upload Payment Screenshot (Optional, PNG/JPG)'}
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D4AF37]/40 bg-[#070C1D]/50 px-4 py-3 text-xs text-[#E9CE7A] hover:bg-[#D4AF37]/10">
                    <Upload className="h-4 w-4" />
                    <span>{screenshotName || (lang === 'hi' ? 'स्क्रीनशॉट चुनें' : 'Choose screenshot')}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleScreenshotUpload} className="hidden" />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={proofLoading}
                    className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] disabled:opacity-60 transition-colors"
                  >
                    {proofLoading
                      ? lang === 'hi'
                        ? 'जमा हो रहा है...'
                        : 'Submitting...'
                      : lang === 'hi'
                      ? 'सत्यापन हेतु जमा करें'
                      : 'Submit for Verification'}
                  </button>

                  <a
                    href={activeBooking.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-950/35 px-5 py-2.5 text-sm font-medium text-emerald-200 hover:bg-emerald-900/45 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {lang === 'hi' ? 'व्हाट्सएप पर विवरण भेजें' : 'Send Details on WhatsApp'}
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    );
  }

  // BOOKING FORM VIEW (Puja or Kundli Consultation)
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-medium text-[#E9CE7A]">
          {mode === 'puja'
            ? lang === 'hi'
              ? 'ऑनलाइन पूजा बुकिंग फॉर्म'
              : 'Online Puja Booking Form'
            : lang === 'hi'
            ? 'ऑनलाइन कुंडली परामर्श बुकिंग'
            : 'Online Kundli Consultation Booking'}
        </p>
        <h1 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-5xl">
          {mode === 'puja'
            ? lang === 'hi'
              ? 'अपना पूजा संकल्प आरंभ करें'
              : 'Schedule Your Vedic Puja'
            : lang === 'hi'
            ? 'आचार्य जी से परामर्श बुक करें'
            : 'Book Your Kundli Consultation'}
        </h1>
        <p className="text-sm text-[#C9BFA7]">
          {lang === 'hi'
            ? 'फॉर्म जमा करने के बाद आपको अद्वितीय UPI QR कोड भुगतान पृष्ठ पर भेजा जाएगा।'
            : 'After submitting this form, you will proceed to a unique dynamic UPI QR payment page.'}
        </p>
      </div>

      {/* Mode Switch Tabs */}
      <div className="inline-flex rounded-lg border border-[#D4AF37]/25 bg-[#0D1530]/70 p-1 mb-8">
        <button
          type="button"
          onClick={() => navigate({ page: 'consultation' })}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            mode === 'consultation' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#E3DAC5] hover:text-[#FFF8E7]'
          }`}
        >
          {lang === 'hi' ? 'कुंडली परामर्श' : 'Kundli Consultation'}
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'book-puja' })}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            mode === 'puja' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#E3DAC5] hover:text-[#FFF8E7]'
          }`}
        >
          {lang === 'hi' ? 'ऑनलाइन पूजा बुकिंग' : 'Online Puja Booking'}
        </button>
      </div>

      <form onSubmit={handleSubmitBooking} className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-2xl temple-glass p-6 sm:p-8 space-y-5">
          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {/* Service / Puja Select */}
          <div>
            <label className="block text-xs font-medium text-[#E9CE7A] mb-1.5">
              {mode === 'puja'
                ? lang === 'hi'
                  ? 'पूजा का चयन करें *'
                  : 'Select Puja *'
                : lang === 'hi'
                ? 'परामर्श सेवा चुनें *'
                : 'Select Consultation Type *'}
            </label>
            {mode === 'puja' ? (
              <select
                required
                value={selectedPujaId}
                onChange={(e) => setSelectedPujaId(Number(e.target.value))}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              >
                {pujas.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#070C1D]">
                    {lang === 'hi' ? p.nameHi : p.nameEn} — ₹{p.priceInr.toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            ) : (
              <select
                required
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(Number(e.target.value))}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#070C1D]">
                    {lang === 'hi' ? s.nameHi : s.nameEn} — ₹{s.priceInr.toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="98XXXXXXXX"
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 font-mono text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'व्हाट्सएप नंबर *' : 'WhatsApp Number *'}
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="98XXXXXXXX"
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 font-mono text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#D4AF37]/15 pt-5">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'जन्म तिथि *' : 'Date of Birth *'}
              </label>
              <input
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3 py-2.5 font-mono text-xs text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'जन्म समय (वैकल्पिक)' : 'Birth Time (Optional)'}
              </label>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3 py-2.5 font-mono text-xs text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'जन्म स्थान *' : 'Birth Place *'}
              </label>
              <input
                type="text"
                required
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder={lang === 'hi' ? 'शहर, राज्य' : 'City, State'}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'गोत्र (वैकल्पिक)' : 'Gotra (Optional)'}
              </label>
              <input
                type="text"
                value={gotra}
                onChange={(e) => setGotra(e.target.value)}
                placeholder={lang === 'hi' ? 'उदा. भारद्वाज' : 'e.g. Bharadwaj'}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'पसंदीदा तिथि *' : 'Preferred Date *'}
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3 py-2.5 font-mono text-xs text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'पसंदीदा समय स्लॉट *' : 'Time Slot *'}
              </label>
              <select
                required
                value={bookingTime}
                onChange={(e) => setBookingTime(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              >
                {slots.map((sl) => (
                  <option key={sl.id} value={sl.slotTime} className="bg-[#070C1D]">
                    {lang === 'hi' ? sl.labelHi : sl.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {mode === 'puja' && (
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'पूजा स्थान (ऑनलाइन / मंदिर / गृह पता)' : 'Puja Location (Online / Temple / Home Address)'}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
              />
            </div>
          )}

          {mode === 'consultation' && (
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">
                {lang === 'hi' ? 'पुरानी कुंडली PDF अपलोड करें (वैकल्पिक)' : 'Upload Kundli PDF (Optional, max 2.4 MB)'}
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#D4AF37]/40 bg-[#070C1D]/50 px-4 py-2.5 text-xs text-[#E9CE7A] hover:bg-[#D4AF37]/10">
                <FileText className="h-4 w-4" />
                <span>{kundliPdfName || (lang === 'hi' ? 'PDF चुनें' : 'Choose PDF file')}</span>
                <input type="file" accept="application/pdf" onChange={handleKundliUpload} className="hidden" />
              </label>
            </div>
          )}

          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1.5">
              {mode === 'puja'
                ? lang === 'hi'
                  ? 'विशेष निर्देश / संकल्प कामना'
                  : 'Special Instructions / Sankalp Note'
                : lang === 'hi'
                ? 'अपने मुख्य प्रश्न लिखें'
                : 'Describe Your Questions'}
            </label>
            <textarea
              rows={3}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D]/80 px-3.5 py-2.5 text-sm text-[#F7F1E3] focus:border-[#E9CE7A] focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-4 rounded-2xl temple-glass p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#FFF8E7]">
            {lang === 'hi' ? 'बुकिंग सारांश' : 'Order Summary'}
          </h2>
          <div className="space-y-3 text-sm border-b border-[#D4AF37]/15 pb-4">
            <div className="flex justify-between gap-3">
              <span className="text-[#C9BFA7]">{lang === 'hi' ? 'चयनित सेवा' : 'Selected'}</span>
              <span className="text-right font-medium text-[#FFF8E7]">
                {mode === 'puja'
                  ? lang === 'hi'
                    ? currentPuja?.nameHi
                    : currentPuja?.nameEn
                  : lang === 'hi'
                  ? currentService?.nameHi
                  : currentService?.nameEn}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#C9BFA7]">{lang === 'hi' ? 'तिथि' : 'Date'}</span>
              <span className="font-mono text-xs text-[#E9CE7A] tabular-nums">{bookingDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#C9BFA7]">{lang === 'hi' ? 'समय' : 'Slot'}</span>
              <span className="font-mono text-xs text-[#E3DAC5]">{bookingTime}</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm text-[#C9BFA7]">{lang === 'hi' ? 'कुल देय राशि' : 'Total Amount'}</span>
            <span className="font-mono text-2xl font-bold text-[#E9CE7A] tabular-nums">
              ₹{displayAmount.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || displayAmount === 0}
            className="w-full rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] disabled:opacity-60 transition-colors"
          >
            {submitting
              ? lang === 'hi'
                ? 'प्रतीक्षा करें...'
                : 'Creating Booking...'
              : lang === 'hi'
              ? 'UPI भुगतान पर आगे बढ़ें'
              : 'Proceed to UPI Payment'}
          </button>

          <p className="text-xs leading-relaxed text-[#C9BFA7]/85">
            {lang === 'hi'
              ? `आधिकारिक UPI: ${BUSINESS_INFO.upiId}। सत्यापन के उपरांत व्हाट्सएप एवं ईमेल पर पुष्टि दी जाती है।`
              : `Official UPI: ${BUSINESS_INFO.upiId}. Confirmed after server-side payment verification.`}
          </p>
        </aside>
      </form>
    </main>
  );
}
