import express from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import QRCode from 'qrcode';
import ExcelJS from 'exceljs';
import { z } from 'zod';
import { asc, desc, eq, and } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';

import { db } from './src/db/index.ts';
import {
  blogPosts,
  bookings,
  consultationSlots,
  contactMessages,
  pujas,
  services,
  siteSettings,
  testimonials,
  users,
} from './src/db/schema.ts';
import {
  SEED_BLOGS,
  SEED_PUJAS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_SLOTS,
  SEED_TESTIMONIALS,
} from './src/db/seedData.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  BUSINESS_INFO,
  buildUpiUri,
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
} from './src/lib/constants.ts';
import { PANCHANG_CITIES, calculateDailyPanchang } from './src/lib/panchang.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env['PORT'] || 3000);

app.set('trust proxy', 1);
app.use(express.json({ limit: '5mb' }));

// Idempotent, lazy seeding (never called at module load / startup — runs on first request)
let seedPromise: Promise<void> | null = null;
async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const existingServices = await db.select({ id: services.id }).from(services).limit(1);
      if (existingServices.length === 0) {
        await db.insert(services).values(SEED_SERVICES).onConflictDoNothing();
      }
      const existingPujas = await db.select({ id: pujas.id }).from(pujas).limit(1);
      if (existingPujas.length === 0) {
        await db.insert(pujas).values(SEED_PUJAS).onConflictDoNothing();
      }
      const existingSlots = await db.select({ id: consultationSlots.id }).from(consultationSlots).limit(1);
      if (existingSlots.length === 0) {
        await db.insert(consultationSlots).values(SEED_SLOTS).onConflictDoNothing();
      }
      const existingBlogs = await db.select({ id: blogPosts.id }).from(blogPosts).limit(1);
      if (existingBlogs.length === 0) {
        await db.insert(blogPosts).values(SEED_BLOGS).onConflictDoNothing();
      }
      const existingTestimonials = await db.select({ id: testimonials.id }).from(testimonials).limit(1);
      if (existingTestimonials.length === 0) {
        await db.insert(testimonials).values(SEED_TESTIMONIALS);
      }
      const existingSettings = await db.select({ id: siteSettings.id }).from(siteSettings).limit(1);
      if (existingSettings.length === 0) {
        const rows = Object.entries(SEED_SETTINGS).map(([settingKey, settingValue]) => ({
          settingKey,
          settingValue,
        }));
        await db.insert(siteSettings).values(rows).onConflictDoNothing();
      }
    } catch (err) {
      seedPromise = null;
      console.error('Seed check error:', err);
      throw err;
    }
  })();
  return seedPromise;
}

function sha256(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generateBookingCode(): string {
  const dt = new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SSS-${y}${m}${d}-${rand}`;
}

function validateDataUri(
  dataUri: string | undefined | null,
  allowedMimes: string[],
  maxBytes = 2.5 * 1024 * 1024
): { valid: boolean; mime?: string; error?: string } {
  if (!dataUri) return { valid: true };
  const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUri);
  if (!match) return { valid: false, error: 'Invalid file format.' };
  const mime = match[1].toLowerCase();
  if (!allowedMimes.includes(mime)) {
    return { valid: false, error: `Unsupported file type (${mime}).` };
  }
  const approxBytes = Math.floor((match[2].replace(/\s/g, '').length * 3) / 4);
  if (approxBytes > maxBytes) {
    return { valid: false, error: 'File exceeds maximum allowed size (2.5 MB).' };
  }
  return { valid: true, mime };
}

function isSafeMapsEmbedUrl(urlStr: string): boolean {
  if (!urlStr) return true;
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'www.google.com' || host === 'maps.google.com' || host === 'google.com';
  } catch {
    return false;
  }
}

function isSafeAssetUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  if (urlStr.startsWith('/src/assets/') || urlStr.startsWith('/')) return !urlStr.startsWith('//');
  try {
    const u = new URL(urlStr);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

// Public Catalog Helpers
function sanitizeBookingForResponse(b: typeof bookings.$inferSelect) {
  return {
    id: b.id,
    bookingCode: b.bookingCode,
    bookingType: b.bookingType,
    pujaId: b.pujaId,
    serviceId: b.serviceId,
    itemName: b.itemName,
    customerName: b.customerName,
    mobile: b.mobile,
    whatsapp: b.whatsapp,
    email: b.email,
    dateOfBirth: b.dateOfBirth,
    birthTime: b.birthTime,
    birthPlace: b.birthPlace,
    gotra: b.gotra,
    bookingDate: b.bookingDate,
    bookingTime: b.bookingTime,
    location: b.location,
    specialInstructions: b.specialInstructions,
    hasKundliPdf: Boolean(b.kundliPdfData),
    kundliPdfName: b.kundliPdfName,
    amountInr: b.amountInr,
    paymentStatus: b.paymentStatus,
    bookingStatus: b.bookingStatus,
    upiRef: b.upiRef,
    hasPaymentScreenshot: Boolean(b.paymentScreenshotData),
    paymentScreenshotName: b.paymentScreenshotName,
    paymentVerifiedAt: b.paymentVerifiedAt,
    hasReport: Boolean(b.reportData),
    reportFileName: b.reportFileName,
    adminNotes: b.adminNotes,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    upiUri: buildUpiUri({
      amountInr: b.amountInr,
      bookingCode: b.bookingCode,
      note: `${BUSINESS_INFO.brandName} ${b.bookingCode}`,
    }),
    whatsappUrl: buildWhatsAppUrl(
      buildBookingWhatsAppMessage({
        customerName: b.customerName,
        bookingCode: b.bookingCode,
        itemName: b.itemName,
        bookingDate: b.bookingDate,
        bookingTime: b.bookingTime,
        amountInr: b.amountInr,
        paymentStatus: b.paymentStatus,
        upiRef: b.upiRef,
      })
    ),
  };
}

// ==========================================
// SEO ROUTES: sitemap.xml & robots.txt
// ==========================================
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /api/admin/\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`;
    const [svcRows, pujaRows, blogRows] = await Promise.all([
      db.select({ slug: services.slug }).from(services).where(eq(services.isActive, true)),
      db.select({ slug: pujas.slug }).from(pujas).where(eq(pujas.isActive, true)),
      db.select({ slug: blogPosts.slug, publishedAt: blogPosts.publishedAt }).from(blogPosts).where(eq(blogPosts.isPublished, true)),
    ]);

    const urls = [
      '/',
      '/services',
      '/pujas',
      '/consultation',
      '/panchang',
      '/blog',
      '/contact',
      '/legal/privacy',
      '/legal/terms',
      '/legal/refund',
      '/legal/disclaimer',
      '/legal/payment',
      ...svcRows.map((s) => `/services/${s.slug}`),
      ...pujaRows.map((p) => `/pujas/${p.slug}`),
      ...blogRows.map((b) => `/blog/${b.slug}`),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${baseUrl}${u}</loc><changefreq>weekly</changefreq></url>`)
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  } catch (err) {
    console.error('Sitemap generation failed:', err);
    res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

// ==========================================
// PUBLIC CATALOG & CONTENT ROUTES
// ==========================================
app.get('/api/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();
    const [svcRows, pujaRows, slotRows, blogRows, testRows, settingsRows] = await Promise.all([
      db.select().from(services).where(eq(services.isActive, true)).orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(pujas).where(eq(pujas.isActive, true)).orderBy(asc(pujas.sortOrder), asc(pujas.id)),
      db.select().from(consultationSlots).where(eq(consultationSlots.isActive, true)).orderBy(asc(consultationSlots.sortOrder)),
      db.select().from(blogPosts).where(eq(blogPosts.isPublished, true)).orderBy(desc(blogPosts.publishedAt), asc(blogPosts.id)),
      db.select().from(testimonials).where(eq(testimonials.isApproved, true)).orderBy(asc(testimonials.id)),
      db.select().from(siteSettings),
    ]);

    const settings: Record<string, string> = {};
    for (const s of settingsRows) settings[s.settingKey] = s.settingValue;

    res.json({
      services: svcRows,
      pujas: pujaRows.map((p) => ({
        ...p,
        availableDatesList: (() => {
          try {
            return JSON.parse(p.availableDates) as string[];
          } catch {
            return [];
          }
        })(),
      })),
      slots: slotRows,
      blogs: blogRows,
      testimonials: testRows,
      settings,
      business: BUSINESS_INFO,
      gatewayConfigured: Boolean(process.env['PAYMENT_WEBHOOK_SECRET']),
    });
  } catch (err) {
    console.error('Bootstrap fetch error:', err);
    res.status(500).json({ error: 'Unable to load website content. Please retry shortly.' });
  }
});

app.get('/api/panchang', (req, res) => {
  try {
    const cityId = String(req.query['city'] || 'ujjain').toLowerCase();
    const city = PANCHANG_CITIES.find((c) => c.id === cityId) || PANCHANG_CITIES[0];
    const dateParam = String(req.query['date'] || '');
    const todayIst = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : todayIst;
    const result = calculateDailyPanchang(dateStr, city);
    res.json({ panchang: result, cities: PANCHANG_CITIES });
  } catch (err) {
    console.error('Panchang calculation error:', err);
    res.status(500).json({ error: 'Failed to calculate astronomical Panchang.' });
  }
});

// ==========================================
// CONTACT FORM
// ==========================================
const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().max(180).optional().default('General Enquiry'),
  message: z.string().trim().min(5).max(2000),
});

app.post('/api/contact', async (req, res) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required contact fields properly.' });
      return;
    }
    await ensureSeeded();
    const [saved] = await db.insert(contactMessages).values(parsed.data).returning({
      id: contactMessages.id,
      createdAt: contactMessages.createdAt,
    });
    res.status(201).json({ ok: true, id: saved.id });
  } catch (err) {
    console.error('Contact insert error:', err);
    res.status(500).json({ error: 'Unable to submit your message right now.' });
  }
});

// ==========================================
// BOOKINGS (PUJA & KUNDLI CONSULTATION)
// ==========================================
const createBookingSchema = z.object({
  bookingType: z.enum(['puja', 'consultation']),
  pujaId: z.number().int().positive().optional().nullable(),
  serviceId: z.number().int().positive().optional().nullable(),
  customerName: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(10).max(15),
  whatsapp: z.string().trim().min(10).max(15),
  email: z.string().trim().email().max(160),
  dateOfBirth: z.string().trim().min(4).max(30),
  birthTime: z.string().trim().max(20).optional().default(''),
  birthPlace: z.string().trim().min(2).max(160),
  gotra: z.string().trim().max(80).optional().default(''),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  bookingTime: z.string().trim().min(2).max(40),
  location: z.string().trim().max(300).optional().default('Online / Temple Sankalp'),
  specialInstructions: z.string().trim().max(1500).optional().default(''),
  kundliPdfName: z.string().trim().max(200).optional().default(''),
  kundliPdfData: z.string().optional().nullable(),
});

app.post('/api/bookings', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please fill all required booking fields accurately.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const d = parsed.data;
    const pdfCheck = validateDataUri(d.kundliPdfData, ['application/pdf']);
    if (!pdfCheck.valid) {
      res.status(400).json({ error: pdfCheck.error || 'Invalid PDF upload.' });
      return;
    }

    // Look up authoritative item & price on the server (never trust client price!)
    let itemName = '';
    let amountInr = 0;
    let pujaId: number | null = null;
    let serviceId: number | null = null;

    if (d.bookingType === 'puja') {
      if (!d.pujaId) {
        res.status(400).json({ error: 'Please select a puja.' });
        return;
      }
      const [puja] = await db.select().from(pujas).where(eq(pujas.id, d.pujaId)).limit(1);
      if (!puja || !puja.isActive) {
        res.status(404).json({ error: 'Selected puja was not found.' });
        return;
      }
      pujaId = puja.id;
      itemName = `${puja.nameHi} (${puja.nameEn})`;
      amountInr = puja.priceInr;
    } else {
      if (!d.serviceId) {
        res.status(400).json({ error: 'Please select a consultation service.' });
        return;
      }
      const [service] = await db.select().from(services).where(eq(services.id, d.serviceId)).limit(1);
      if (!service || !service.isActive) {
        res.status(404).json({ error: 'Selected consultation service was not found.' });
        return;
      }
      serviceId = service.id;
      itemName = `${service.nameHi} (${service.nameEn})`;
      amountInr = service.priceInr;
    }

    const bookingCode = generateBookingCode();
    const rawAccessToken = crypto.randomBytes(24).toString('hex');
    const accessTokenHash = sha256(rawAccessToken);

    const [created] = await db
      .insert(bookings)
      .values({
        bookingCode,
        userId: req.dbUser?.id ?? null,
        bookingType: d.bookingType,
        pujaId,
        serviceId,
        itemName,
        customerName: d.customerName,
        mobile: d.mobile,
        whatsapp: d.whatsapp,
        email: d.email,
        dateOfBirth: d.dateOfBirth,
        birthTime: d.birthTime || null,
        birthPlace: d.birthPlace,
        gotra: d.gotra || null,
        bookingDate: d.bookingDate,
        bookingTime: d.bookingTime,
        location: d.location || 'Online / Temple Sankalp',
        specialInstructions: d.specialInstructions || null,
        kundliPdfName: d.kundliPdfData ? d.kundliPdfName || 'kundli.pdf' : null,
        kundliPdfData: d.kundliPdfData || null,
        amountInr,
        paymentStatus: 'payment_pending',
        bookingStatus: 'pending',
        accessTokenHash,
      })
      .returning();

    const upiUri = buildUpiUri({
      amountInr: created.amountInr,
      bookingCode: created.bookingCode,
      note: `${BUSINESS_INFO.brandName} ${created.bookingCode}`,
    });
    const qrDataUrl = await QRCode.toDataURL(upiUri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 320,
      color: { dark: '#0B1226', light: '#FFFBF0' },
    });

    res.status(201).json({
      booking: sanitizeBookingForResponse(created),
      accessToken: rawAccessToken,
      qrDataUrl,
    });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ error: 'Unable to save booking. Please try again.' });
  }
});

async function authorizeBookingAccess(
  req: AuthRequest,
  booking: typeof bookings.$inferSelect
): Promise<boolean> {
  if (req.dbUser?.role === 'admin') return true;
  if (req.dbUser && booking.userId && booking.userId === req.dbUser.id) return true;
  const headerToken = String(req.headers['x-booking-token'] || req.query['token'] || '').trim();
  if (headerToken && safeEqual(sha256(headerToken), booking.accessTokenHash)) return true;
  return false;
}

app.get('/api/bookings/:code', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const code = String(req.params['code'] || '').trim().toUpperCase();
    const [booking] = await db.select().from(bookings).where(eq(bookings.bookingCode, code)).limit(1);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    const allowed = await authorizeBookingAccess(req, booking);
    if (!allowed) {
      res.status(403).json({ error: 'Access denied. Please sign in or use your booking link.' });
      return;
    }
    const upiUri = buildUpiUri({
      amountInr: booking.amountInr,
      bookingCode: booking.bookingCode,
      note: `${BUSINESS_INFO.brandName} ${booking.bookingCode}`,
    });
    const qrDataUrl = await QRCode.toDataURL(upiUri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 320,
      color: { dark: '#0B1226', light: '#FFFBF0' },
    });
    res.json({
      booking: sanitizeBookingForResponse(booking),
      qrDataUrl,
    });
  } catch (err) {
    console.error('Get booking error:', err);
    res.status(500).json({ error: 'Unable to fetch booking details.' });
  }
});

const submitPaymentSchema = z.object({
  upiRef: z.string().trim().min(6).max(64).optional().default(''),
  paymentScreenshotName: z.string().trim().max(200).optional().default(''),
  paymentScreenshotData: z.string().optional().nullable(),
});

// Submitting payment proof NEVER marks payment as 'verified' — strictly 'verification_pending'!
app.post('/api/bookings/:code/payment-proof', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const code = String(req.params['code'] || '').trim().toUpperCase();
    const [booking] = await db.select().from(bookings).where(eq(bookings.bookingCode, code)).limit(1);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    const allowed = await authorizeBookingAccess(req, booking);
    if (!allowed) {
      res.status(403).json({ error: 'Unauthorized to update this booking.' });
      return;
    }
    if (booking.paymentStatus === 'verified') {
      res.status(400).json({ error: 'Payment for this booking is already verified.' });
      return;
    }

    const parsed = submitPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment reference details.' });
      return;
    }
    const { upiRef, paymentScreenshotName, paymentScreenshotData } = parsed.data;
    if (!upiRef && !paymentScreenshotData) {
      res.status(400).json({ error: 'Please enter a UTR/transaction reference or upload a payment screenshot.' });
      return;
    }

    const imgCheck = validateDataUri(paymentScreenshotData, [
      'image/png',
      'image/jpeg',
      'image/webp',
    ]);
    if (!imgCheck.valid) {
      res.status(400).json({ error: imgCheck.error || 'Please upload a PNG, JPG, or WEBP screenshot.' });
      return;
    }

    const [updated] = await db
      .update(bookings)
      .set({
        upiRef: upiRef || booking.upiRef,
        paymentScreenshotName: paymentScreenshotData
          ? paymentScreenshotName || 'payment-proof.png'
          : booking.paymentScreenshotName,
        paymentScreenshotData: paymentScreenshotData || booking.paymentScreenshotData,
        paymentStatus: 'verification_pending',
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, booking.id))
      .returning();

    res.json({
      booking: sanitizeBookingForResponse(updated),
      message: 'Payment details received. Status is now Payment Verification Pending until verified by our team.',
    });
  } catch (err) {
    console.error('Submit payment proof error:', err);
    res.status(500).json({ error: 'Unable to submit payment details.' });
  }
});

// Download protected booking attachment (report, screenshot, kundli PDF)
app.get('/api/bookings/:code/file/:kind', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const code = String(req.params['code'] || '').trim().toUpperCase();
    const kind = String(req.params['kind'] || '');
    const [booking] = await db.select().from(bookings).where(eq(bookings.bookingCode, code)).limit(1);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    const allowed = await authorizeBookingAccess(req, booking);
    if (!allowed) {
      res.status(403).json({ error: 'Unauthorized.' });
      return;
    }
    let dataUri: string | null = null;
    let fileName = 'file';
    if (kind === 'report') {
      dataUri = booking.reportData;
      fileName = booking.reportFileName || `${code}-report.pdf`;
    } else if (kind === 'screenshot') {
      dataUri = booking.paymentScreenshotData;
      fileName = booking.paymentScreenshotName || `${code}-payment.png`;
    } else if (kind === 'kundli') {
      dataUri = booking.kundliPdfData;
      fileName = booking.kundliPdfName || `${code}-kundli.pdf`;
    }
    if (!dataUri) {
      res.status(404).json({ error: 'Requested file is not available yet.' });
      return;
    }
    const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/s.exec(dataUri);
    if (!match) {
      res.status(500).json({ error: 'Stored file is invalid.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    res.setHeader('Content-Type', match[1]);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}"`);
    res.send(buffer);
  } catch (err) {
    console.error('Download attachment error:', err);
    res.status(500).json({ error: 'Download failed.' });
  }
});

// Server-side Payment Gateway Webhook (requires HMAC signature when gateway configured)
app.post('/api/webhooks/payment', async (req, res) => {
  const secret = process.env['PAYMENT_WEBHOOK_SECRET'];
  if (!secret) {
    res.status(503).json({
      error: 'Automated payment gateway webhook is not configured yet. Payments remain Verification Pending for manual reconciliation.',
    });
    return;
  }
  const sig = String(req.headers['x-webhook-signature'] || '');
  const expected = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(req.body))
    .digest('hex');
  if (!sig || !safeEqual(sig, expected)) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }
  const bookingCode = String(req.body?.bookingCode || '').trim().toUpperCase();
  const status = String(req.body?.status || '');
  const transactionRef = String(req.body?.transactionRef || '').trim();
  const amountInr = Number(req.body?.amountInr || 0);
  if (!bookingCode || status !== 'captured') {
    res.status(400).json({ error: 'Ignored webhook payload.' });
    return;
  }
  const [booking] = await db.select().from(bookings).where(eq(bookings.bookingCode, bookingCode)).limit(1);
  if (!booking || amountInr < booking.amountInr) {
    res.status(400).json({ error: 'Booking mismatch or insufficient amount.' });
    return;
  }
  await db
    .update(bookings)
    .set({
      paymentStatus: 'verified',
      bookingStatus: 'confirmed',
      upiRef: transactionRef || booking.upiRef,
      paymentVerifiedAt: new Date(),
      paymentVerifiedBy: 'gateway-webhook',
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, booking.id));
  res.json({ ok: true });
});

// ==========================================
// CUSTOMER DASHBOARD ROUTES
// ==========================================
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: req.dbUser });
});

const profileUpdateSchema = z.object({
  fullName: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  whatsapp: z.string().trim().max(20).optional(),
  gotra: z.string().trim().max(80).optional(),
  dateOfBirth: z.string().trim().max(30).optional(),
  birthTime: z.string().trim().max(20).optional(),
  birthPlace: z.string().trim().max(160).optional(),
});

app.put('/api/me/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile fields.' });
      return;
    }
    const [updated] = await db
      .update(users)
      .set(parsed.data)
      .where(eq(users.id, req.dbUser!.id))
      .returning();
    res.json({ user: updated });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

app.get('/api/me/bookings', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, req.dbUser!.id))
      .orderBy(desc(bookings.createdAt));
    res.json({ bookings: rows.map(sanitizeBookingForResponse) });
  } catch (err) {
    console.error('Customer bookings error:', err);
    res.status(500).json({ error: 'Unable to fetch your bookings.' });
  }
});

// Reschedule eligible customer booking
app.patch('/api/me/bookings/:id/reschedule', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const schema = z.object({
      bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      bookingTime: z.string().trim().min(2).max(40),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please select a valid new date and time.' });
      return;
    }
    const [existing] = await db
      .select()
      .from(bookings)
      .where(and(eq(bookings.id, id), eq(bookings.userId, req.dbUser!.id)))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    if (existing.bookingStatus === 'completed' || existing.bookingStatus === 'cancelled') {
      res.status(400).json({ error: 'Completed or cancelled bookings cannot be rescheduled.' });
      return;
    }
    const [updated] = await db
      .update(bookings)
      .set({
        bookingDate: parsed.data.bookingDate,
        bookingTime: parsed.data.bookingTime,
        bookingStatus: 'rescheduled',
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))
      .returning();
    res.json({ booking: sanitizeBookingForResponse(updated) });
  } catch (err) {
    console.error('Reschedule error:', err);
    res.status(500).json({ error: 'Unable to reschedule booking.' });
  }
});

// Cancel eligible customer booking
app.patch('/api/me/bookings/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const [existing] = await db
      .select()
      .from(bookings)
      .where(and(eq(bookings.id, id), eq(bookings.userId, req.dbUser!.id)))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    if (existing.bookingStatus === 'completed' || existing.bookingStatus === 'cancelled') {
      res.status(400).json({ error: 'This booking cannot be cancelled.' });
      return;
    }
    const [updated] = await db
      .update(bookings)
      .set({
        bookingStatus: 'cancelled',
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))
      .returning();
    res.json({ booking: sanitizeBookingForResponse(updated) });
  } catch (err) {
    console.error('Cancel error:', err);
    res.status(500).json({ error: 'Unable to cancel booking.' });
  }
});

// ==========================================
// ADMIN DASHBOARD ROUTES (RBAC Protected)
// ==========================================
app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const [allBookings, allUsers, allServices, allPujas, allSlots, allBlogs, allTestimonials, allMessages, allSettings] =
      await Promise.all([
        db.select().from(bookings).orderBy(desc(bookings.createdAt)),
        db.select({
          id: users.id,
          email: users.email,
          fullName: users.fullName,
          phone: users.phone,
          whatsapp: users.whatsapp,
          role: users.role,
          createdAt: users.createdAt,
        }).from(users).orderBy(desc(users.createdAt)),
        db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
        db.select().from(pujas).orderBy(asc(pujas.sortOrder), asc(pujas.id)),
        db.select().from(consultationSlots).orderBy(asc(consultationSlots.sortOrder)),
        db.select().from(blogPosts).orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id)),
        db.select().from(testimonials).orderBy(desc(testimonials.id)),
        db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
        db.select().from(siteSettings),
      ]);

    const totalRevenue = allBookings
      .filter((b) => b.paymentStatus === 'verified')
      .reduce((acc, b) => acc + b.amountInr, 0);
    const pendingPayments = allBookings.filter(
      (b) => b.paymentStatus === 'payment_pending' || b.paymentStatus === 'verification_pending'
    ).length;
    const confirmedBookings = allBookings.filter((b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed').length;

    const settings: Record<string, string> = {};
    for (const s of allSettings) settings[s.settingKey] = s.settingValue;

    res.json({
      stats: {
        totalCustomers: allUsers.filter((u) => u.role !== 'admin').length,
        totalBookings: allBookings.length,
        totalRevenue,
        pendingPayments,
        confirmedBookings,
        newMessages: allMessages.filter((m) => m.status === 'new').length,
      },
      bookings: allBookings.map(sanitizeBookingForResponse),
      customers: allUsers,
      services: allServices,
      pujas: allPujas,
      slots: allSlots,
      blogs: allBlogs,
      testimonials: allTestimonials,
      messages: allMessages,
      settings,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Unable to load admin dashboard.' });
  }
});

// Admin verify payment / update booking status / upload report
app.patch('/api/admin/bookings/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const schema = z.object({
      paymentStatus: z.enum(['payment_pending', 'verification_pending', 'verified', 'rejected']).optional(),
      bookingStatus: z.enum(['pending', 'confirmed', 'rescheduled', 'completed', 'cancelled']).optional(),
      adminNotes: z.string().max(1500).optional(),
      reportFileName: z.string().max(200).optional(),
      reportData: z.string().optional().nullable(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid booking update payload.' });
      return;
    }
    if (parsed.data.reportData) {
      const check = validateDataUri(parsed.data.reportData, ['application/pdf', 'image/png', 'image/jpeg']);
      if (!check.valid) {
        res.status(400).json({ error: check.error || 'Invalid report file.' });
        return;
      }
    }
    const updatePayload: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.paymentStatus) {
      updatePayload.paymentStatus = parsed.data.paymentStatus;
      if (parsed.data.paymentStatus === 'verified') {
        updatePayload.paymentVerifiedAt = new Date();
        updatePayload.paymentVerifiedBy = req.dbUser?.email || 'admin';
      }
    }
    if (parsed.data.bookingStatus) updatePayload.bookingStatus = parsed.data.bookingStatus;
    if (parsed.data.adminNotes !== undefined) updatePayload.adminNotes = parsed.data.adminNotes;
    if (parsed.data.reportData) {
      updatePayload.reportData = parsed.data.reportData;
      updatePayload.reportFileName = parsed.data.reportFileName || 'report.pdf';
    }

    const [updated] = await db
      .update(bookings)
      .set(updatePayload)
      .where(eq(bookings.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    res.json({ booking: sanitizeBookingForResponse(updated) });
  } catch (err) {
    console.error('Admin update booking error:', err);
    res.status(500).json({ error: 'Unable to update booking.' });
  }
});

// Admin CRUD: Services
const serviceSchema = z.object({
  id: z.number().int().optional(),
  slug: z.string().trim().min(2).max(120),
  category: z.enum(['kundli', 'dosh', 'life', 'vastu']),
  nameHi: z.string().trim().min(2).max(160),
  nameEn: z.string().trim().min(2).max(160),
  shortDescHi: z.string().trim().min(4).max(300),
  shortDescEn: z.string().trim().min(4).max(300),
  descriptionHi: z.string().trim().min(5).max(3000),
  descriptionEn: z.string().trim().min(5).max(3000),
  benefitsHi: z.string().trim().min(2).max(2000),
  benefitsEn: z.string().trim().min(2).max(2000),
  durationMinutes: z.number().int().min(10).max(480),
  priceInr: z.number().int().min(1).max(500000),
  imageUrl: z.string().trim().min(1).max(500),
  isActive: z.boolean().optional().default(true),
});

app.post('/api/admin/services', requireAdmin, async (req, res) => {
  try {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success || !isSafeAssetUrl(parsed.data.imageUrl)) {
      res.status(400).json({ error: 'Invalid service data or image URL.' });
      return;
    }
    const { id: _id, ...rest } = parsed.data;
    const [created] = await db.insert(services).values(rest).returning();
    res.status(201).json({ service: created });
  } catch (err) {
    console.error('Create service error:', err);
    res.status(500).json({ error: 'Unable to create service (slug may already exist).' });
  }
});

app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params['id']);
    const parsed = serviceSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service update.' });
      return;
    }
    if (parsed.data.imageUrl && !isSafeAssetUrl(parsed.data.imageUrl)) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }
    const { id: _id, ...rest } = parsed.data;
    const [updated] = await db.update(services).set(rest).where(eq(services.id, id)).returning();
    res.json({ service: updated });
  } catch (err) {
    console.error('Update service error:', err);
    res.status(500).json({ error: 'Unable to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params['id']);
    await db.update(services).set({ isActive: false }).where(eq(services.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ error: 'Unable to archive service.' });
  }
});

// Admin CRUD: Pujas
const pujaSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  category: z.enum(['shanti', 'dosh_nivaran', 'prosperity', 'sanskar', 'special']),
  nameHi: z.string().trim().min(2).max(160),
  nameEn: z.string().trim().min(2).max(160),
  shortDescHi: z.string().trim().min(4).max(300),
  shortDescEn: z.string().trim().min(4).max(300),
  descriptionHi: z.string().trim().min(5).max(3000),
  descriptionEn: z.string().trim().min(5).max(3000),
  benefitsHi: z.string().trim().min(2).max(2000),
  benefitsEn: z.string().trim().min(2).max(2000),
  samagriHi: z.string().trim().min(2).max(2000),
  samagriEn: z.string().trim().min(2).max(2000),
  availableDates: z.string().trim().min(2).max(1000),
  durationHours: z.string().trim().min(1).max(60),
  priceInr: z.number().int().min(1).max(1000000),
  imageUrl: z.string().trim().min(1).max(500),
  isPopular: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

app.post('/api/admin/pujas', requireAdmin, async (req, res) => {
  try {
    const parsed = pujaSchema.safeParse(req.body);
    if (!parsed.success || !isSafeAssetUrl(parsed.data.imageUrl)) {
      res.status(400).json({ error: 'Invalid puja details or image URL.' });
      return;
    }
    const [created] = await db.insert(pujas).values(parsed.data).returning();
    res.status(201).json({ puja: created });
  } catch (err) {
    console.error('Create puja error:', err);
    res.status(500).json({ error: 'Unable to create puja (slug may already exist).' });
  }
});

app.put('/api/admin/pujas/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params['id']);
    const parsed = pujaSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid puja update.' });
      return;
    }
    if (parsed.data.imageUrl && !isSafeAssetUrl(parsed.data.imageUrl)) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }
    const [updated] = await db.update(pujas).set(parsed.data).where(eq(pujas.id, id)).returning();
    res.json({ puja: updated });
  } catch (err) {
    console.error('Update puja error:', err);
    res.status(500).json({ error: 'Unable to update puja.' });
  }
});

app.delete('/api/admin/pujas/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params['id']);
    await db.update(pujas).set({ isActive: false }).where(eq(pujas.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete puja error:', err);
    res.status(500).json({ error: 'Unable to archive puja.' });
  }
});

// Admin Slots Management
app.post('/api/admin/slots', requireAdmin, async (req, res) => {
  try {
    const schema = z.object({
      slotTime: z.string().trim().min(3).max(30),
      labelHi: z.string().trim().min(2).max(60),
      labelEn: z.string().trim().min(2).max(60),
      maxBookings: z.number().int().min(1).max(50).default(3),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid slot details.' });
      return;
    }
    const [created] = await db.insert(consultationSlots).values(parsed.data).returning();
    res.status(201).json({ slot: created });
  } catch (err) {
    console.error('Add slot error:', err);
    res.status(500).json({ error: 'Unable to add slot.' });
  }
});

app.patch('/api/admin/slots/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params['id']);
    const schema = z.object({
      isActive: z.boolean().optional(),
      maxBookings: z.number().int().min(1).max(50).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid slot update.' });
      return;
    }
    const [updated] = await db.update(consultationSlots).set(parsed.data).where(eq(consultationSlots.id, id)).returning();
    res.json({ slot: updated });
  } catch (err) {
    console.error('Update slot error:', err);
    res.status(500).json({ error: 'Unable to update slot.' });
  }
});

// Admin Blogs Management
const blogSchema = z.object({
  slug: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  titleHi: z.string().trim().min(3).max(240),
  titleEn: z.string().trim().min(3).max(240),
  excerptHi: z.string().trim().min(5).max(500),
  excerptEn: z.string().trim().min(5).max(500),
  contentHi: z.string().trim().min(10).max(12000),
  contentEn: z.string().trim().min(10).max(12000),
  imageUrl: z.string().trim().min(1).max(500),
  authorName: z.string().trim().min(2).max(120),
  readTime: z.string().trim().min(2).max(40),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isPublished: z.boolean().optional().default(true),
});

app.post('/api/admin/blogs', requireAdmin, async (req, res) => {
  try {
    const parsed = blogSchema.safeParse(req.body);
    if (!parsed.success || !isSafeAssetUrl(parsed.data.imageUrl)) {
      res.status(400).json({ error: 'Invalid blog details or image URL.' });
      return;
    }
    const [created] = await db.insert(blogPosts).values(parsed.data).returning();
    res.status(201).json({ blog: created });
  } catch (err) {
    console.error('Create blog error:', err);
    res.status(500).json({ error: 'Unable to publish blog post.' });
  }
});

app.delete('/api/admin/blogs/:id', requireAdmin, async (req, res) => {
  try {
    await db.delete(blogPosts).where(eq(blogPosts.id, Number(req.params['id'])));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete blog error:', err);
    res.status(500).json({ error: 'Unable to delete blog post.' });
  }
});

// Admin Testimonials Management
app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      city: z.string().trim().min(2).max(80),
      serviceName: z.string().trim().min(2).max(120),
      quoteHi: z.string().trim().min(5).max(1000),
      quoteEn: z.string().trim().min(5).max(1000),
      rating: z.number().int().min(1).max(5).default(5),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial data.' });
      return;
    }
    const [created] = await db.insert(testimonials).values({ ...parsed.data, isApproved: true }).returning();
    res.status(201).json({ testimonial: created });
  } catch (err) {
    console.error('Add testimonial error:', err);
    res.status(500).json({ error: 'Unable to add testimonial.' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  try {
    await db.delete(testimonials).where(eq(testimonials.id, Number(req.params['id'])));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete testimonial error:', err);
    res.status(500).json({ error: 'Unable to delete testimonial.' });
  }
});

// Admin Site Settings (Homepage Banner, Google Maps Embed URL, Timings)
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const schema = z.record(z.string(), z.string().max(2000));
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings object.' });
      return;
    }
    if (parsed.data['google_maps_embed_url'] && !isSafeMapsEmbedUrl(parsed.data['google_maps_embed_url'])) {
      res.status(400).json({ error: 'Google Maps URL must be an https://www.google.com/maps embed URL.' });
      return;
    }
    for (const [settingKey, settingValue] of Object.entries(parsed.data)) {
      await db
        .insert(siteSettings)
        .values({ settingKey, settingValue, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.settingKey,
          set: { settingValue, updatedAt: new Date() },
        });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Update settings error:', err);
    res.status(500).json({ error: 'Unable to save site settings.' });
  }
});

// Admin Contact Message Status
app.patch('/api/admin/messages/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params['id']);
    await db.update(contactMessages).set({ status: 'resolved' }).where(eq(contactMessages.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Update message error:', err);
    res.status(500).json({ error: 'Unable to update message.' });
  }
});

// Admin Real Excel (.xlsx) Export
app.get('/api/admin/export-bookings', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));
    const wb = new ExcelJS.Workbook();
    wb.creator = BUSINESS_INFO.brandName;
    const sheet = wb.addWorksheet('Bookings');

    sheet.columns = [
      { header: 'Booking ID', key: 'bookingCode', width: 20 },
      { header: 'Type', key: 'bookingType', width: 14 },
      { header: 'Service / Puja', key: 'itemName', width: 32 },
      { header: 'Customer Name', key: 'customerName', width: 22 },
      { header: 'Mobile', key: 'mobile', width: 15 },
      { header: 'WhatsApp', key: 'whatsapp', width: 15 },
      { header: 'Email', key: 'email', width: 26 },
      { header: 'DOB', key: 'dateOfBirth', width: 14 },
      { header: 'Birth Time', key: 'birthTime', width: 12 },
      { header: 'Birth Place', key: 'birthPlace', width: 20 },
      { header: 'Gotra', key: 'gotra', width: 14 },
      { header: 'Booking Date', key: 'bookingDate', width: 14 },
      { header: 'Preferred Time', key: 'bookingTime', width: 14 },
      { header: 'Location', key: 'location', width: 24 },
      { header: 'Amount (INR)', key: 'amountInr', width: 14 },
      { header: 'Payment Status', key: 'paymentStatus', width: 22 },
      { header: 'Booking Status', key: 'bookingStatus', width: 16 },
      { header: 'UPI Ref (UTR)', key: 'upiRef', width: 20 },
      { header: 'Created At', key: 'createdAt', width: 20 },
    ];

    sheet.getRow(1).font = { bold: true };
    for (const r of rows) {
      sheet.addRow({
        bookingCode: r.bookingCode,
        bookingType: r.bookingType,
        itemName: r.itemName,
        customerName: r.customerName,
        mobile: r.mobile,
        whatsapp: r.whatsapp,
        email: r.email,
        dateOfBirth: r.dateOfBirth,
        birthTime: r.birthTime || '',
        birthPlace: r.birthPlace,
        gotra: r.gotra || '',
        bookingDate: r.bookingDate,
        bookingTime: r.bookingTime,
        location: r.location || '',
        amountInr: r.amountInr,
        paymentStatus: r.paymentStatus,
        bookingStatus: r.bookingStatus,
        upiRef: r.upiRef || '',
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 19).replace('T', ' ') : '',
      });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="ShubhSankalpSewa-Bookings.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export bookings error:', err);
    res.status(500).json({ error: 'Unable to export Excel workbook.' });
  }
});

// ==========================================
// VITE MIDDLEWARE (DEV) & STATIC DIST (PROD)
// ==========================================
async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShubhSankalpSewa server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
