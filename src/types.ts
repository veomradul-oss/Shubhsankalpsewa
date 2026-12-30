export type Lang = 'hi' | 'en';

export interface ServiceItem {
  id: number;
  slug: string;
  category: string;
  nameHi: string;
  nameEn: string;
  shortDescHi: string;
  shortDescEn: string;
  descriptionHi: string;
  descriptionEn: string;
  benefitsHi: string;
  benefitsEn: string;
  durationMinutes: number;
  priceInr: number;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export interface PujaItem {
  id: number;
  slug: string;
  category: string;
  nameHi: string;
  nameEn: string;
  shortDescHi: string;
  shortDescEn: string;
  descriptionHi: string;
  descriptionEn: string;
  benefitsHi: string;
  benefitsEn: string;
  samagriHi: string;
  samagriEn: string;
  availableDates: string;
  availableDatesList?: string[];
  durationHours: string;
  priceInr: number;
  imageUrl: string;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface SlotItem {
  id: number;
  slotTime: string;
  labelHi: string;
  labelEn: string;
  maxBookings: number;
  isActive: boolean;
  sortOrder: number;
}

export interface BlogItem {
  id: number;
  slug: string;
  category: string;
  titleHi: string;
  titleEn: string;
  excerptHi: string;
  excerptEn: string;
  contentHi: string;
  contentEn: string;
  imageUrl: string;
  authorName: string;
  readTime: string;
  isPublished: boolean;
  publishedAt: string;
}

export interface TestimonialItem {
  id: number;
  name: string;
  city: string;
  serviceName: string;
  quoteHi: string;
  quoteEn: string;
  rating: number;
  isApproved?: boolean;
}

export interface BookingItem {
  id: number;
  bookingCode: string;
  bookingType: 'puja' | 'consultation';
  pujaId: number | null;
  serviceId: number | null;
  itemName: string;
  customerName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  dateOfBirth: string;
  birthTime: string | null;
  birthPlace: string;
  gotra: string | null;
  bookingDate: string;
  bookingTime: string;
  location: string | null;
  specialInstructions: string | null;
  hasKundliPdf: boolean;
  kundliPdfName: string | null;
  amountInr: number;
  paymentStatus: 'payment_pending' | 'verification_pending' | 'verified' | 'rejected';
  bookingStatus: 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled';
  upiRef: string | null;
  hasPaymentScreenshot: boolean;
  paymentScreenshotName: string | null;
  paymentVerifiedAt: string | null;
  hasReport: boolean;
  reportFileName: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  upiUri: string;
  whatsappUrl: string;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  whatsapp: string | null;
  gotra: string | null;
  dateOfBirth: string | null;
  birthTime: string | null;
  birthPlace: string | null;
  role: 'customer' | 'admin';
  createdAt?: string;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  createdAt: string;
}

export interface AppRoute {
  page:
    | 'home'
    | 'services'
    | 'service-detail'
    | 'pujas'
    | 'puja-detail'
    | 'book-puja'
    | 'consultation'
    | 'booking-status'
    | 'panchang'
    | 'blog'
    | 'blog-detail'
    | 'contact'
    | 'legal'
    | 'dashboard'
    | 'admin';
  slug?: string;
  bookingCode?: string;
  accessToken?: string;
  preselectId?: number;
}
