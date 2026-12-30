import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Download,
  LogOut,
  MessageCircle,
  User,
  CheckCircle2,
  X,
} from 'lucide-react';
import { authFetch, signInWithGoogle, logOut } from '../lib/firebase.ts';
import { BookingStatusText, PaymentStatusText } from '../components/MandalaArtwork.tsx';
import type { AppRoute, BookingItem, Lang, SlotItem, UserProfile } from '../types.ts';

interface CustomerDashboardProps {
  lang: Lang;
  userProfile: UserProfile | null;
  authReady: boolean;
  slots: SlotItem[];
  onProfileUpdated: (p: UserProfile) => void;
  navigate: (route: AppRoute) => void;
}

export function CustomerDashboard({
  lang,
  userProfile,
  authReady,
  slots,
  onProfileUpdated,
  navigate,
}: CustomerDashboardProps) {
  const [tab, setTab] = useState<'bookings' | 'profile'>('bookings');
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Reschedule modal
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingItem | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  // Profile form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [gotra, setGotra] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadBookings = () => {
    if (!userProfile) return;
    setLoading(true);
    setError('');
    authFetch('/api/me/bookings')
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load bookings');
        setBookings(json.bookings || []);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to fetch bookings.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (userProfile) {
      setFullName(userProfile.fullName || '');
      setPhone(userProfile.phone || '');
      setWhatsapp(userProfile.whatsapp || '');
      setGotra(userProfile.gotra || '');
      setDateOfBirth(userProfile.dateOfBirth || '');
      setBirthTime(userProfile.birthTime || '');
      setBirthPlace(userProfile.birthPlace || '');
      loadBookings();
    }
  }, [userProfile?.id]);

  const handleDownloadReport = async (code: string, fileName: string | null) => {
    try {
      const res = await authFetch(`/api/bookings/${encodeURIComponent(code)}/file/report`);
      if (!res.ok) throw new Error('Report not available');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `${code}-report.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(lang === 'hi' ? 'रिपोर्ट डाउनलोड नहीं हो सकी।' : 'Unable to download report.');
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setError('');
    setNotice('');
    try {
      const res = await authFetch(`/api/me/bookings/${rescheduleTarget.id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ bookingDate: newDate, bookingTime: newTime }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Reschedule failed');
      setRescheduleTarget(null);
      setNotice(lang === 'hi' ? 'बुकिंग सफलतापूर्वक पुनर्निर्धारित की गई।' : 'Booking rescheduled successfully.');
      loadBookings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reschedule.');
    }
  };

  const handleCancel = async (b: BookingItem) => {
    setError('');
    setNotice('');
    try {
      const res = await authFetch(`/api/me/bookings/${b.id}/cancel`, { method: 'PATCH' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Cancel failed');
      setNotice(lang === 'hi' ? 'बुकिंग रद्द कर दी गई।' : 'Booking cancelled.');
      loadBookings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setNotice('');
    try {
      const res = await authFetch('/api/me/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          phone,
          whatsapp,
          gotra,
          dateOfBirth,
          birthTime,
          birthPlace,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Profile update failed');
      onProfileUpdated(json.user);
      setNotice(lang === 'hi' ? 'प्रोफ़ाइल सुरक्षित की गई।' : 'Profile updated successfully.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center text-[#C9BFA7]">
        {lang === 'hi' ? 'कृपया प्रतीक्षा करें...' : 'Loading account...'}
      </main>
    );
  }

  if (!userProfile) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-2xl temple-glass p-8 sm:p-10 text-center space-y-5">
          <User className="mx-auto h-10 w-10 text-[#E9CE7A]" />
          <h1 className="font-display text-3xl font-bold text-[#FFF8E7]">
            {lang === 'hi' ? 'कस्टमर डैशबोर्ड लॉगिन' : 'Customer Dashboard Sign In'}
          </h1>
          <p className="text-sm text-[#C9BFA7]">
            {lang === 'hi'
              ? 'अपनी बुकिंग्स, भुगतान स्थिति, रिपोर्ट डाउनलोड व पुनर्निर्धारण देखने के लिए Google खाते से साइन इन करें।'
              : 'Sign in with Google to track bookings, verify payment status, download reports, reschedule, and manage your profile.'}
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle().catch(() => setError('Sign-in was cancelled or blocked.'))}
            className="inline-flex items-center justify-center rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A] transition-colors"
          >
            {lang === 'hi' ? 'Google से साइन इन करें' : 'Continue with Google'}
          </button>
          {error && <p className="text-xs text-rose-300">{error}</p>}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="text-xs font-medium text-[#E9CE7A]">
            {lang === 'hi' ? 'मेरा खाता' : 'Customer Dashboard'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
            {userProfile.fullName || userProfile.email}
          </h1>
          <p className="text-xs text-[#C9BFA7] mt-1">{userProfile.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {userProfile.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className="rounded-lg border border-[#D4AF37]/40 px-4 py-2 text-xs font-medium text-[#E9CE7A] hover:bg-[#D4AF37]/15"
            >
              {lang === 'hi' ? 'एडमिन पैनल खोलें' : 'Open Admin Dashboard'}
            </button>
          )}
          <button
            type="button"
            onClick={() => logOut()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/25 px-4 py-2 text-xs font-medium text-[#C9BFA7] hover:text-[#FFF8E7]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'लॉग आउट' : 'Sign Out'}
          </button>
        </div>
      </div>

      <div className="inline-flex rounded-lg border border-[#D4AF37]/25 bg-[#0D1530]/70 p-1 mb-6">
        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'bookings' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#E3DAC5]'
          }`}
        >
          {lang === 'hi' ? `मेरी बुकिंग्स (${bookings.length})` : `My Bookings (${bookings.length})`}
        </button>
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'profile' ? 'bg-[#D4AF37] text-[#070C1D]' : 'text-[#E3DAC5]'
          }`}
        >
          {lang === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}
        </button>
      </div>

      {error && <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-sm text-rose-200">{error}</div>}
      {notice && (
        <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-4">
          {loading && <p className="text-sm text-[#C9BFA7]">{lang === 'hi' ? 'लोड हो रहा है...' : 'Loading bookings...'}</p>}
          {!loading && bookings.length === 0 && (
            <div className="rounded-2xl temple-glass p-10 text-center space-y-4">
              <p className="text-sm text-[#C9BFA7]">
                {lang === 'hi' ? 'अभी तक आपकी कोई बुकिंग नहीं है।' : 'You do not have any bookings yet.'}
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'consultation' })}
                  className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070C1D]"
                >
                  {lang === 'hi' ? 'परामर्श बुक करें' : 'Book Consultation'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'pujas' })}
                  className="rounded-lg border border-[#D4AF37]/40 px-5 py-2.5 text-xs font-medium text-[#E9CE7A]"
                >
                  {lang === 'hi' ? 'पूजा बुक करें' : 'Book Online Puja'}
                </button>
              </div>
            </div>
          )}

          {bookings.map((b) => {
            const canModify = b.bookingStatus !== 'completed' && b.bookingStatus !== 'cancelled';
            return (
              <div key={b.id} className="rounded-2xl temple-glass p-6 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9BFA7]">
                      <span className="font-mono text-[#E9CE7A]">{b.bookingCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{b.bookingType}</span>
                      <span aria-hidden="true">·</span>
                      <PaymentStatusText status={b.paymentStatus} lang={lang} />
                      <span aria-hidden="true">·</span>
                      <BookingStatusText status={b.bookingStatus} lang={lang} />
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#FFF8E7]">{b.itemName}</h2>
                    <p className="mt-1 text-xs text-[#C9BFA7] flex items-center gap-1.5 font-mono tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                      {b.bookingDate} · {b.bookingTime}
                    </p>
                  </div>
                  <p className="font-mono text-xl font-bold text-[#E9CE7A] tabular-nums">
                    ₹{b.amountInr.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 border-t border-[#D4AF37]/15 pt-4 text-xs">
                  {b.paymentStatus !== 'verified' && b.bookingStatus !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'booking-status', bookingCode: b.bookingCode })}
                      className="rounded-lg bg-[#D4AF37] px-3.5 py-2 font-semibold text-[#070C1D] hover:bg-[#E9CE7A]"
                    >
                      {lang === 'hi' ? 'UPI QR / भुगतान जमा करें' : 'View UPI QR / Submit Proof'}
                    </button>
                  )}
                  {b.hasReport && (
                    <button
                      type="button"
                      onClick={() => handleDownloadReport(b.bookingCode, b.reportFileName)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 px-3.5 py-2 text-emerald-200 hover:bg-emerald-900/40"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'रिपोर्ट डाउनलोड करें' : 'Download Report'}
                    </button>
                  )}
                  {canModify && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleTarget(b);
                          setNewDate(b.bookingDate);
                          setNewTime(b.bookingTime);
                        }}
                        className="rounded-lg border border-[#D4AF37]/30 px-3.5 py-2 text-[#E3DAC5] hover:border-[#E9CE7A]"
                      >
                        {lang === 'hi' ? 'समय बदलें' : 'Reschedule'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancel(b)}
                        className="rounded-lg border border-rose-500/35 px-3.5 py-2 text-rose-300 hover:bg-rose-950/35"
                      >
                        {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                      </button>
                    </>
                  )}
                  <a
                    href={b.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 px-3.5 py-2 text-emerald-200 hover:bg-emerald-950/40"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-2xl rounded-2xl temple-glass p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'पूरा नाम' : 'Full Name'}</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]" />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'गोत्र' : 'Gotra'}</label>
              <input type="text" value={gotra} onChange={(e) => setGotra(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]" />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-sm text-[#F7F1E3]" />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'व्हाट्सएप नंबर' : 'WhatsApp Number'}</label>
              <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-sm text-[#F7F1E3]" />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth'}</label>
              <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-xs text-[#F7F1E3] [color-scheme:dark]" />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'जन्म समय' : 'Birth Time'}</label>
              <input type="time" value={birthTime} onChange={(e) => setBirthTime(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-xs text-[#F7F1E3] [color-scheme:dark]" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1.5">{lang === 'hi' ? 'जन्म स्थान' : 'Birth Place'}</label>
            <input type="text" value={birthPlace} onChange={(e) => setBirthPlace(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]" />
          </div>
          <button type="submit" disabled={savingProfile} className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A]">
            {savingProfile ? (lang === 'hi' ? 'सुरक्षित हो रहा है...' : 'Saving...') : lang === 'hi' ? 'प्रोफ़ाइल सुरक्षित करें' : 'Save Profile'}
          </button>
        </form>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleRescheduleSubmit} className="w-full max-w-md rounded-2xl temple-glass bg-[#0A1026] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#FFF8E7]">
                {lang === 'hi' ? 'बुकिंग पुनर्निर्धारित करें' : 'Reschedule Booking'}
              </h3>
              <button type="button" onClick={() => setRescheduleTarget(null)} className="text-[#C9BFA7] hover:text-[#FFF8E7]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[#E9CE7A] font-mono">{rescheduleTarget.bookingCode}</p>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1">{lang === 'hi' ? 'नई तिथि' : 'New Date'}</label>
              <input type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-xs text-[#F7F1E3] [color-scheme:dark]" />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1">{lang === 'hi' ? 'नया समय स्लॉट' : 'New Slot'}</label>
              <select required value={newTime} onChange={(e) => setNewTime(e.target.value)} className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]">
                {slots.map((s) => (
                  <option key={s.id} value={s.slotTime} className="bg-[#070C1D]">{lang === 'hi' ? s.labelHi : s.labelEn}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setRescheduleTarget(null)} className="rounded-lg border border-[#D4AF37]/30 px-4 py-2 text-xs text-[#E3DAC5]">
                {lang === 'hi' ? 'बंद करें' : 'Cancel'}
              </button>
              <button type="submit" className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D]">
                {lang === 'hi' ? 'पुष्टि करें' : 'Confirm Reschedule'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
