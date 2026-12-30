import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name'),
  phone: text('phone'),
  whatsapp: text('whatsapp'),
  gotra: text('gotra'),
  dateOfBirth: text('date_of_birth'),
  birthTime: text('birth_time'),
  birthPlace: text('birth_place'),
  role: text('role').notNull().default('customer'), // 'customer' | 'admin'
  createdAt: timestamp('created_at').defaultNow(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(), // 'kundli' | 'dosh' | 'life' | 'vastu'
  nameHi: text('name_hi').notNull(),
  nameEn: text('name_en').notNull(),
  shortDescHi: text('short_desc_hi').notNull(),
  shortDescEn: text('short_desc_en').notNull(),
  descriptionHi: text('description_hi').notNull(),
  descriptionEn: text('description_en').notNull(),
  benefitsHi: text('benefits_hi').notNull(),
  benefitsEn: text('benefits_en').notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(45),
  priceInr: integer('price_inr').notNull(),
  imageUrl: text('image_url').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const pujas = pgTable('pujas', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(), // 'shanti' | 'dosh_nivaran' | 'prosperity' | 'sanskar' | 'special'
  nameHi: text('name_hi').notNull(),
  nameEn: text('name_en').notNull(),
  shortDescHi: text('short_desc_hi').notNull(),
  shortDescEn: text('short_desc_en').notNull(),
  descriptionHi: text('description_hi').notNull(),
  descriptionEn: text('description_en').notNull(),
  benefitsHi: text('benefits_hi').notNull(),
  benefitsEn: text('benefits_en').notNull(),
  samagriHi: text('samagri_hi').notNull(),
  samagriEn: text('samagri_en').notNull(),
  availableDates: text('available_dates').notNull(), // JSON array of YYYY-MM-DD
  durationHours: text('duration_hours').notNull(),
  priceInr: integer('price_inr').notNull(),
  imageUrl: text('image_url').notNull(),
  isPopular: boolean('is_popular').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const consultationSlots = pgTable('consultation_slots', {
  id: serial('id').primaryKey(),
  slotTime: text('slot_time').notNull().unique(),
  labelHi: text('label_hi').notNull(),
  labelEn: text('label_en').notNull(),
  maxBookings: integer('max_bookings').notNull().default(3),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  bookingCode: text('booking_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  bookingType: text('booking_type').notNull(), // 'puja' | 'consultation'
  pujaId: integer('puja_id').references(() => pujas.id),
  serviceId: integer('service_id').references(() => services.id),
  itemName: text('item_name').notNull(),
  customerName: text('customer_name').notNull(),
  mobile: text('mobile').notNull(),
  whatsapp: text('whatsapp').notNull(),
  email: text('email').notNull(),
  dateOfBirth: text('date_of_birth').notNull(),
  birthTime: text('birth_time'),
  birthPlace: text('birth_place').notNull(),
  gotra: text('gotra'),
  bookingDate: text('booking_date').notNull(),
  bookingTime: text('booking_time').notNull(),
  location: text('location'),
  specialInstructions: text('special_instructions'),
  kundliPdfName: text('kundli_pdf_name'),
  kundliPdfData: text('kundli_pdf_data'),
  amountInr: integer('amount_inr').notNull(),
  paymentStatus: text('payment_status').notNull().default('payment_pending'), // 'payment_pending' | 'verification_pending' | 'verified' | 'rejected'
  bookingStatus: text('booking_status').notNull().default('pending'), // 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'
  upiRef: text('upi_ref'),
  paymentScreenshotName: text('payment_screenshot_name'),
  paymentScreenshotData: text('payment_screenshot_data'),
  paymentVerifiedAt: timestamp('payment_verified_at'),
  paymentVerifiedBy: text('payment_verified_by'),
  reportFileName: text('report_file_name'),
  reportData: text('report_data'),
  adminNotes: text('admin_notes'),
  accessTokenHash: text('access_token_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const blogPosts = pgTable('blog_posts', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(),
  titleHi: text('title_hi').notNull(),
  titleEn: text('title_en').notNull(),
  excerptHi: text('excerpt_hi').notNull(),
  excerptEn: text('excerpt_en').notNull(),
  contentHi: text('content_hi').notNull(),
  contentEn: text('content_en').notNull(),
  imageUrl: text('image_url').notNull(),
  authorName: text('author_name').notNull(),
  readTime: text('read_time').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
  publishedAt: text('published_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  city: text('city').notNull(),
  serviceName: text('service_name').notNull(),
  quoteHi: text('quote_hi').notNull(),
  quoteEn: text('quote_en').notNull(),
  rating: integer('rating').notNull().default(5),
  isApproved: boolean('is_approved').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  subject: text('subject'),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  settingKey: text('setting_key').notNull().unique(),
  settingValue: text('setting_value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
