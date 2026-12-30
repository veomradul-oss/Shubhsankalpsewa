import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  MessageCircle,
  Plus,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { authFetch, signInWithGoogle } from '../lib/firebase.ts';
import { BookingStatusText, PaymentStatusText } from '../components/MandalaArtwork.tsx';
import { GENERATED_IMAGES, BLOG_CATEGORIES } from '../lib/constants.ts';
import type {
  BlogItem,
  BookingItem,
  ContactMessageItem,
  Lang,
  PujaItem,
  ServiceItem,
  SlotItem,
  TestimonialItem,
  UserProfile,
} from '../types.ts';

interface AdminDashboardProps {
  lang: Lang;
  userProfile: UserProfile | null;
  authReady: boolean;
  onCatalogChanged: () => void;
}

interface AdminOverviewData {
  stats: {
    totalCustomers: number;
    totalBookings: number;
    totalRevenue: number;
    pendingPayments: number;
    confirmedBookings: number;
    newMessages: number;
  };
  bookings: BookingItem[];
  customers: UserProfile[];
  services: ServiceItem[];
  pujas: PujaItem[];
  slots: SlotItem[];
  blogs: BlogItem[];
  testimonials: TestimonialItem[];
  messages: ContactMessageItem[];
  settings: Record<string, string>;
}

type AdminTab =
  | 'bookings'
  | 'pujas'
  | 'services'
  | 'slots'
  | 'blogs'
  | 'testimonials'
  | 'messages'
  | 'settings';

function readFileDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('File read error'));
    r.readAsDataURL(file);
  });
}

export function AdminDashboard({
  lang,
  userProfile,
  authReady,
  onCatalogChanged,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('bookings');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Settings editor
  const [settingsDraft, setSettingsDraft] = useState<Record<string, string>>({});

  // Quick Add Forms
  const [newPuja, setNewPuja] = useState({
    nameHi: '',
    nameEn: '',
    slug: '',
    category: 'shanti',
    priceInr: '2100',
    durationHours: '2 Hours',
    shortDescHi: '',
    shortDescEn: '',
    samagriHi: 'समस्त वैदिक सामग्री सम्मिलित।',
    samagriEn: 'Complete Vedic samagri included.',
  });

  const [newSlot, setNewSlot] = useState({ slotTime: '', labelHi: '', labelEn: '', maxBookings: '3' });
  const [newBlog, setNewBlog] = useState({
    titleHi: '',
    titleEn: '',
    slug: '',
    category: 'Vedic Astrology',
    excerptHi: '',
    excerptEn: '',
    contentHi: '',
    contentEn: '',
    authorName: 'आचार्य वेदप्रकाश शास्त्री',
  });
  const [newTest, setNewTest] = useState({
    name: '',
    city: '',
    serviceName: '',
    quoteHi: '',
    quoteEn: '',
    rating: '5',
  });

  const fetchOverview = () => {
    if (userProfile?.role !== 'admin') return;
    setLoading(true);
    setError('');
    authFetch('/api/admin/overview')
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Access denied');
        setData(json);
        setSettingsDraft(json.settings || {});
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (userProfile?.role === 'admin') {
      fetchOverview();
    }
  }, [userProfile?.role]);

  const handleExportExcel = async () => {
    try {
      const res = await authFetch('/api/admin/export-bookings');
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ShubhSankalpSewa-Bookings.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Unable to export Excel workbook.');
    }
  };

  const handleUpdateBooking = async (
    id: number,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    setError('');
    setNotice('');
    try {
      const res = await authFetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Update failed');
      setNotice(successMsg);
      fetchOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to update booking.');
    }
  };

  const handleAdminDownloadFile = async (code: string, kind: 'screenshot' | 'kundli' | 'report') => {
    try {
      const res = await authFetch(`/api/bookings/${encodeURIComponent(code)}/file/${kind}`);
      if (!res.ok) throw new Error('File unavailable');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${code}-${kind}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Could not download attachment.');
    }
  };

  const handleUploadReport = async (bookingId: number, file: File) => {
    try {
      const reportData = await readFileDataUri(file);
      await handleUpdateBooking(
        bookingId,
        { reportFileName: file.name, reportData },
        'Report uploaded and made available in the customer dashboard.'
      );
    } catch {
      setError('Failed to upload report.');
    }
  };

  const handleUpdatePrice = async (kind: 'pujas' | 'services', id: number, priceInr: number) => {
    try {
      const res = await authFetch(`/api/admin/${kind}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ priceInr }),
      });
      if (!res.ok) throw new Error('Price update failed');
      setNotice('Price updated successfully.');
      fetchOverview();
      onCatalogChanged();
    } catch {
      setError('Unable to update price.');
    }
  };

  const handleArchiveItem = async (kind: 'pujas' | 'services', id: number) => {
    try {
      const res = await authFetch(`/api/admin/${kind}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Archive failed');
      setNotice('Item removed from public catalog.');
      fetchOverview();
      onCatalogChanged();
    } catch {
      setError('Unable to delete item.');
    }
  };

  const handleAddPuja = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug =
        newPuja.slug.trim() ||
        newPuja.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const res = await authFetch('/api/admin/pujas', {
        method: 'POST',
        body: JSON.stringify({
          slug,
          category: newPuja.category,
          nameHi: newPuja.nameHi,
          nameEn: newPuja.nameEn,
          shortDescHi: newPuja.shortDescHi,
          shortDescEn: newPuja.shortDescEn,
          descriptionHi: newPuja.shortDescHi,
          descriptionEn: newPuja.shortDescEn,
          benefitsHi: 'सुख, शांति एवं समृद्धि\nसकारात्मक ऊर्जा वृद्धि',
          benefitsEn: 'Peace, harmony, and prosperity\nPositive spiritual energy',
          samagriHi: newPuja.samagriHi,
          samagriEn: newPuja.samagriEn,
          availableDates: JSON.stringify([
            new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
            new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10),
          ]),
          durationHours: newPuja.durationHours,
          priceInr: Number(newPuja.priceInr) || 2100,
          imageUrl: GENERATED_IMAGES.navgrahHavan,
          isPopular: false,
          isActive: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not add puja');
      setNotice('New puja added.');
      setNewPuja({ ...newPuja, nameHi: '', nameEn: '', slug: '', shortDescHi: '', shortDescEn: '' });
      fetchOverview();
      onCatalogChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to add puja.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsDraft),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save settings');
      setNotice('Site settings saved.');
      onCatalogChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  if (!authReady) {
    return <main className="mx-auto max-w-5xl px-4 py-20 text-center text-[#C9BFA7]">Loading...</main>;
  }

  if (!userProfile) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-2xl temple-glass p-8 text-center space-y-5">
          <Shield className="mx-auto h-10 w-10 text-[#E9CE7A]" />
          <h1 className="font-display text-3xl font-bold text-[#FFF8E7]">Admin Login</h1>
          <p className="text-sm text-[#C9BFA7]">
            Sign in with the authorized administrator Google account to manage bookings, verify UPI payments, and edit content.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle().catch(() => setError('Sign-in cancelled.'))}
            className="rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A]"
          >
            Sign in with Google
          </button>
          {error && <p className="text-xs text-rose-300">{error}</p>}
        </div>
      </main>
    );
  }

  if (userProfile.role !== 'admin') {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="rounded-2xl temple-glass p-8">
          <Shield className="mx-auto h-10 w-10 text-rose-300 mb-3" />
          <h1 className="font-display text-2xl font-bold text-[#FFF8E7]">Administrator Access Required</h1>
          <p className="mt-2 text-sm text-[#C9BFA7]">
            Signed in as {userProfile.email}, which does not have administrator permissions.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#E9CE7A]">ShubhSankalpSewa Management</p>
          <h1 className="font-display text-3xl font-bold text-[#FFF8E7] sm:text-4xl">
            {lang === 'hi' ? 'एडमिन डैशबोर्ड' : 'Admin Dashboard'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={fetchOverview}
            className="rounded-lg border border-[#D4AF37]/30 px-4 py-2 text-xs font-medium text-[#E3DAC5] hover:border-[#E9CE7A]"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D] hover:bg-[#E9CE7A]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Excel (.xlsx)
          </button>
        </div>
      </div>

      {error && <div className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-sm text-rose-200">{error}</div>}
      {notice && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* KPI Metrics Row */}
      {data && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {[
            { label: 'Total Customers', val: data.stats.totalCustomers },
            { label: 'Total Bookings', val: data.stats.totalBookings },
            { label: 'Verified Revenue', val: `₹${data.stats.totalRevenue.toLocaleString('en-IN')}` },
            { label: 'Pending Payments', val: data.stats.pendingPayments },
            { label: 'Confirmed Bookings', val: data.stats.confirmedBookings },
          ].map((k) => (
            <div key={k.label} className="rounded-xl temple-glass p-5">
              <p className="text-xs text-[#C9BFA7]">{k.label}</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#E9CE7A] tabular-nums">{k.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-[#D4AF37]/20 pb-3">
        {(
          [
            ['bookings', 'Bookings & Payments'],
            ['pujas', 'Pujas'],
            ['services', 'Services'],
            ['slots', 'Slots'],
            ['blogs', 'Blogs'],
            ['testimonials', 'Testimonials'],
            ['messages', `Messages (${data?.stats.newMessages || 0})`],
            ['settings', 'Banner & Maps'],
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-[#D4AF37] text-[#070C1D]'
                : 'border border-[#D4AF37]/20 text-[#E3DAC5] hover:border-[#D4AF37]/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && !data && <p className="text-sm text-[#C9BFA7]">Loading dashboard data...</p>}

      {/* BOOKINGS & PAYMENT VERIFICATION */}
      {data && tab === 'bookings' && (
        <div className="space-y-4">
          {data.bookings.length === 0 ? (
            <div className="rounded-xl temple-glass p-8 text-center text-sm text-[#C9BFA7]">
              No bookings recorded yet.
            </div>
          ) : (
            data.bookings.map((b) => (
              <div key={b.id} className="rounded-xl temple-glass p-5 space-y-3">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9BFA7]">
                      <span className="font-mono text-[#E9CE7A] font-semibold">{b.bookingCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{b.bookingType}</span>
                      <span aria-hidden="true">·</span>
                      <PaymentStatusText status={b.paymentStatus} lang="en" />
                      <span aria-hidden="true">·</span>
                      <BookingStatusText status={b.bookingStatus} lang="en" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#FFF8E7]">{b.itemName}</h3>
                    <p className="text-xs text-[#E3DAC5]">
                      {b.customerName} · {b.mobile} · {b.email} · Gotra: {b.gotra || '—'}
                    </p>
                    <p className="text-xs text-[#C9BFA7] font-mono tabular-nums">
                      DOB: {b.dateOfBirth} {b.birthTime || ''} ({b.birthPlace}) · Slot: {b.bookingDate} {b.bookingTime}
                    </p>
                    {b.upiRef && (
                      <p className="text-xs font-mono text-amber-200">Submitted UTR: {b.upiRef}</p>
                    )}
                    {b.specialInstructions && (
                      <p className="text-xs text-[#C9BFA7] italic">Note: {b.specialInstructions}</p>
                    )}
                  </div>
                  <div className="text-left lg:text-right">
                    <p className="font-mono text-xl font-bold text-[#E9CE7A] tabular-nums">
                      ₹{b.amountInr.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#D4AF37]/15 pt-3 text-xs">
                  {b.paymentStatus !== 'verified' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBooking(
                          b.id,
                          { paymentStatus: 'verified', bookingStatus: 'confirmed' },
                          `Booking ${b.bookingCode} verified and confirmed.`
                        )
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                    >
                      Verify Payment & Confirm
                    </button>
                  )}
                  {b.paymentStatus === 'verification_pending' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBooking(
                          b.id,
                          { paymentStatus: 'rejected' },
                          `Booking ${b.bookingCode} marked for review.`
                        )
                      }
                      className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-rose-300 hover:bg-rose-950/40"
                    >
                      Reject Proof
                    </button>
                  )}
                  {b.bookingStatus === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBooking(b.id, { bookingStatus: 'completed' }, 'Marked completed.')
                      }
                      className="rounded-lg border border-[#D4AF37]/40 px-3 py-1.5 text-[#E9CE7A]"
                    >
                      Mark Completed
                    </button>
                  )}
                  {b.hasPaymentScreenshot && (
                    <button
                      type="button"
                      onClick={() => handleAdminDownloadFile(b.bookingCode, 'screenshot')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/30 px-3 py-1.5 text-[#E3DAC5]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Payment Proof
                    </button>
                  )}
                  {b.hasKundliPdf && (
                    <button
                      type="button"
                      onClick={() => handleAdminDownloadFile(b.bookingCode, 'kundli')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/30 px-3 py-1.5 text-[#E3DAC5]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Kundli PDF
                    </button>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D4AF37]/30 px-3 py-1.5 text-[#E9CE7A] hover:bg-[#D4AF37]/10">
                    <Upload className="h-3.5 w-3.5" />
                    {b.hasReport ? 'Replace Report' : 'Upload Report'}
                    <input
                      type="file"
                      accept="application/pdf,image/png,image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadReport(b.id, f);
                      }}
                    />
                  </label>
                  <a
                    href={b.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 px-3 py-1.5 text-emerald-200 hover:bg-emerald-950/40"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp Notify
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PUJAS MANAGEMENT */}
      {data && tab === 'pujas' && (
        <div className="space-y-6">
          <form onSubmit={handleAddPuja} className="rounded-xl temple-glass p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#FFF8E7] flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#D4AF37]" /> Add New Puja
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input required placeholder="Name (Hindi)" value={newPuja.nameHi} onChange={(e) => setNewPuja({ ...newPuja, nameHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="Name (English)" value={newPuja.nameEn} onChange={(e) => setNewPuja({ ...newPuja, nameEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required type="number" placeholder="Price INR" value={newPuja.priceInr} onChange={(e) => setNewPuja({ ...newPuja, priceInr: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-xs text-[#F7F1E3]" />
              <input required placeholder="Short desc (Hindi)" value={newPuja.shortDescHi} onChange={(e) => setNewPuja({ ...newPuja, shortDescHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="Short desc (English)" value={newPuja.shortDescEn} onChange={(e) => setNewPuja({ ...newPuja, shortDescEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <select value={newPuja.category} onChange={(e) => setNewPuja({ ...newPuja, category: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]">
                <option value="shanti">Shanti</option>
                <option value="dosh_nivaran">Dosh Nivaran</option>
                <option value="prosperity">Prosperity</option>
                <option value="sanskar">Sanskar</option>
                <option value="special">Special</option>
              </select>
            </div>
            <button type="submit" className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D]">Add Puja</button>
          </form>

          <div className="overflow-x-auto rounded-xl temple-glass">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D4AF37]/20 text-[#C9BFA7]">
                <tr>
                  <th className="p-3">Puja Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price (INR)</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4AF37]/10">
                {data.pujas.filter((p) => p.isActive).map((p) => (
                  <PriceRow
                    key={p.id}
                    name={`${p.nameHi} / ${p.nameEn}`}
                    category={p.category}
                    price={p.priceInr}
                    onSave={(val) => handleUpdatePrice('pujas', p.id, val)}
                    onDelete={() => handleArchiveItem('pujas', p.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SERVICES MANAGEMENT */}
      {data && tab === 'services' && (
        <div className="overflow-x-auto rounded-xl temple-glass">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D4AF37]/20 text-[#C9BFA7]">
              <tr>
                <th className="p-3">Service Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price (INR)</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4AF37]/10">
              {data.services.filter((s) => s.isActive).map((s) => (
                <PriceRow
                  key={s.id}
                  name={`${s.nameHi} / ${s.nameEn}`}
                  category={s.category}
                  price={s.priceInr}
                  onSave={(val) => handleUpdatePrice('services', s.id, val)}
                  onDelete={() => handleArchiveItem('services', s.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SLOTS */}
      {data && tab === 'slots' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await authFetch('/api/admin/slots', {
                method: 'POST',
                body: JSON.stringify({
                  slotTime: newSlot.slotTime,
                  labelHi: newSlot.labelHi,
                  labelEn: newSlot.labelEn,
                  maxBookings: Number(newSlot.maxBookings) || 3,
                }),
              });
              if (res.ok) {
                setNewSlot({ slotTime: '', labelHi: '', labelEn: '', maxBookings: '3' });
                setNotice('Slot added.');
                fetchOverview();
                onCatalogChanged();
              } else {
                setError('Could not add slot.');
              }
            }}
            className="rounded-xl temple-glass p-5 grid grid-cols-1 gap-3 sm:grid-cols-5"
          >
            <input required placeholder="e.g. 06:00 AM" value={newSlot.slotTime} onChange={(e) => setNewSlot({ ...newSlot, slotTime: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            <input required placeholder="Label (Hindi)" value={newSlot.labelHi} onChange={(e) => setNewSlot({ ...newSlot, labelHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            <input required placeholder="Label (English)" value={newSlot.labelEn} onChange={(e) => setNewSlot({ ...newSlot, labelEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            <input required type="number" min={1} placeholder="Capacity" value={newSlot.maxBookings} onChange={(e) => setNewSlot({ ...newSlot, maxBookings: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-xs text-[#F7F1E3]" />
            <button type="submit" className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D]">Add Slot</button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.slots.map((sl) => (
              <div key={sl.id} className="rounded-xl temple-glass p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-sm font-semibold text-[#FFF8E7]">{sl.slotTime}</p>
                  <p className="text-xs text-[#C9BFA7]">Max: {sl.maxBookings}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/slots/${sl.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ isActive: !sl.isActive }),
                    });
                    fetchOverview();
                    onCatalogChanged();
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    sl.isActive ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30' : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {sl.isActive ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOGS */}
      {data && tab === 'blogs' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const slug = newBlog.slug.trim() || newBlog.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
              const res = await authFetch('/api/admin/blogs', {
                method: 'POST',
                body: JSON.stringify({
                  ...newBlog,
                  slug,
                  imageUrl: GENERATED_IMAGES.kundli,
                  readTime: '4 min read',
                  publishedAt: new Date().toISOString().slice(0, 10),
                  isPublished: true,
                }),
              });
              if (res.ok) {
                setNewBlog({ ...newBlog, titleHi: '', titleEn: '', slug: '', excerptHi: '', excerptEn: '', contentHi: '', contentEn: '' });
                setNotice('Blog published.');
                fetchOverview();
                onCatalogChanged();
              } else {
                setError('Could not publish blog.');
              }
            }}
            className="rounded-xl temple-glass p-6 space-y-3"
          >
            <h2 className="font-display text-xl font-semibold text-[#FFF8E7]">Publish New Article</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input required placeholder="Title (Hindi)" value={newBlog.titleHi} onChange={(e) => setNewBlog({ ...newBlog, titleHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="Title (English)" value={newBlog.titleEn} onChange={(e) => setNewBlog({ ...newBlog, titleEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <select value={newBlog.category} onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]">
                {BLOG_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{c.labelEn}</option>
                ))}
              </select>
              <input required placeholder="Excerpt (Hindi)" value={newBlog.excerptHi} onChange={(e) => setNewBlog({ ...newBlog, excerptHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="Excerpt (English)" value={newBlog.excerptEn} onChange={(e) => setNewBlog({ ...newBlog, excerptEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="Author" value={newBlog.authorName} onChange={(e) => setNewBlog({ ...newBlog, authorName: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <textarea required rows={3} placeholder="Content (Hindi)" value={newBlog.contentHi} onChange={(e) => setNewBlog({ ...newBlog, contentHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <textarea required rows={3} placeholder="Content (English)" value={newBlog.contentEn} onChange={(e) => setNewBlog({ ...newBlog, contentEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            </div>
            <button type="submit" className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D]">Publish Blog</button>
          </form>

          <div className="space-y-2">
            {data.blogs.map((b) => (
              <div key={b.id} className="rounded-xl temple-glass px-4 py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#FFF8E7]">{b.titleHi}</p>
                  <p className="text-xs text-[#C9BFA7]">{b.category} · {b.publishedAt}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/blogs/${b.id}`, { method: 'DELETE' });
                    fetchOverview();
                    onCatalogChanged();
                  }}
                  className="text-rose-300 hover:text-rose-200 p-1.5"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {data && tab === 'testimonials' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await authFetch('/api/admin/testimonials', {
                method: 'POST',
                body: JSON.stringify({ ...newTest, rating: Number(newTest.rating) }),
              });
              if (res.ok) {
                setNewTest({ name: '', city: '', serviceName: '', quoteHi: '', quoteEn: '', rating: '5' });
                setNotice('Testimonial added.');
                fetchOverview();
                onCatalogChanged();
              }
            }}
            className="rounded-xl temple-glass p-6 space-y-3"
          >
            <h2 className="font-display text-xl font-semibold text-[#FFF8E7]">Add Testimonial</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input required placeholder="Name" value={newTest.name} onChange={(e) => setNewTest({ ...newTest, name: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="City" value={newTest.city} onChange={(e) => setNewTest({ ...newTest, city: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <input required placeholder="Service Name" value={newTest.serviceName} onChange={(e) => setNewTest({ ...newTest, serviceName: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <textarea required rows={2} placeholder="Quote (Hindi)" value={newTest.quoteHi} onChange={(e) => setNewTest({ ...newTest, quoteHi: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
              <textarea required rows={2} placeholder="Quote (English)" value={newTest.quoteEn} onChange={(e) => setNewTest({ ...newTest, quoteEn: e.target.value })} className="rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]" />
            </div>
            <button type="submit" className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070C1D]">Add Testimonial</button>
          </form>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.testimonials.map((t) => (
              <div key={t.id} className="rounded-xl temple-glass p-4 flex justify-between gap-3">
                <div>
                  <p className="text-sm text-[#FFF8E7] font-medium">{t.name} · {t.city}</p>
                  <p className="text-xs text-[#C9BFA7] mt-1">{t.quoteHi}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                    fetchOverview();
                    onCatalogChanged();
                  }}
                  className="text-rose-300 h-fit"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTACT MESSAGES */}
      {data && tab === 'messages' && (
        <div className="space-y-3">
          {data.messages.length === 0 ? (
            <div className="rounded-xl temple-glass p-8 text-center text-sm text-[#C9BFA7]">No messages yet.</div>
          ) : (
            data.messages.map((m) => (
              <div key={m.id} className="rounded-xl temple-glass p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#FFF8E7]">{m.name} · {m.phone} · {m.email}</p>
                  <p className="text-xs text-[#E9CE7A]">{m.subject}</p>
                  <p className="text-sm text-[#C9BFA7]">{m.message}</p>
                </div>
                {m.status === 'new' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await authFetch(`/api/admin/messages/${m.id}`, { method: 'PATCH' });
                      fetchOverview();
                    }}
                    className="rounded-lg border border-emerald-400/40 px-3 py-1.5 text-xs text-emerald-200 whitespace-nowrap"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* SETTINGS (HOMEPAGE BANNER & GOOGLE MAPS) */}
      {data && tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="max-w-3xl rounded-xl temple-glass p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#FFF8E7]">
            Homepage Banner & Google Maps Settings
          </h2>
          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1">Hero Heading (Hindi)</label>
            <input
              type="text"
              value={settingsDraft['hero_heading_hi'] || ''}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, hero_heading_hi: e.target.value })}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1">Hero Heading (English)</label>
            <input
              type="text"
              value={settingsDraft['hero_heading_en'] || ''}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, hero_heading_en: e.target.value })}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1">Hero Subheading (Hindi)</label>
            <textarea
              rows={2}
              value={settingsDraft['hero_subheading_hi'] || ''}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, hero_subheading_hi: e.target.value })}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1">Hero Subheading (English)</label>
            <textarea
              rows={2}
              value={settingsDraft['hero_subheading_en'] || ''}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, hero_subheading_en: e.target.value })}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-sm text-[#F7F1E3]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#C9BFA7] mb-1">Google Maps Embed URL</label>
            <input
              type="url"
              value={settingsDraft['google_maps_embed_url'] || ''}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, google_maps_embed_url: e.target.value })}
              className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 font-mono text-xs text-[#F7F1E3]"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1">Business Timings (Hindi)</label>
              <input
                type="text"
                value={settingsDraft['business_timings_hi'] || ''}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, business_timings_hi: e.target.value })}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C9BFA7] mb-1">Business Timings (English)</label>
              <input
                type="text"
                value={settingsDraft['business_timings_en'] || ''}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, business_timings_en: e.target.value })}
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#070C1D] px-3 py-2 text-xs text-[#F7F1E3]"
              />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070C1D] hover:bg-[#E9CE7A]">
            Save Settings
          </button>
        </form>
      )}
    </main>
  );
}

function PriceRow({
  name,
  category,
  price,
  onSave,
  onDelete,
}: {
  name: string;
  category: string;
  price: number;
  onSave: (val: number) => void;
  onDelete: () => void;
}) {
  const [val, setVal] = useState(String(price));
  return (
    <tr>
      <td className="p-3 text-[#FFF8E7] font-medium">{name}</td>
      <td className="p-3 text-[#C9BFA7]">{category}</td>
      <td className="p-3">
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="w-24 rounded border border-[#D4AF37]/30 bg-[#070C1D] px-2 py-1 font-mono text-xs text-[#E9CE7A]"
          />
          <button
            type="button"
            onClick={() => onSave(Number(val))}
            className="rounded border border-[#D4AF37]/30 px-2 py-1 text-[11px] text-[#E9CE7A] hover:bg-[#D4AF37]/15"
          >
            Save
          </button>
        </div>
      </td>
      <td className="p-3 text-right">
        <button type="button" onClick={onDelete} className="text-rose-300 hover:text-rose-200 p-1">
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}
