import React, { useState } from 'react';
import { Flame } from 'lucide-react';

export function MandalaRing({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.8">
        <circle cx="200" cy="200" r="192" />
        <circle cx="200" cy="200" r="168" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="134" />
        <circle cx="200" cy="200" r="96" strokeDasharray="2 5" />
        <circle cx="200" cy="200" r="56" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 200 + Math.cos(angle) * 56;
          const y1 = 200 + Math.sin(angle) * 56;
          const x2 = 200 + Math.cos(angle) * 192;
          const y2 = 200 + Math.sin(angle) * 192;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity="0.22" />;
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const deg = i * 30;
          return (
            <path
              key={`p-${i}`}
              d="M200 32 C222 72, 222 108, 200 138 C178 108, 178 72, 200 32 Z"
              transform={`rotate(${deg} 200 200)`}
              strokeOpacity="0.28"
            />
          );
        })}
        {Array.from({ length: 8 }).map((_, i) => {
          const deg = i * 45 + 22.5;
          return (
            <path
              key={`q-${i}`}
              d="M200 104 C216 128, 216 150, 200 166 C184 150, 184 128, 200 104 Z"
              transform={`rotate(${deg} 200 200)`}
              strokeOpacity="0.4"
            />
          );
        })}
      </g>
    </svg>
  );
}

export function SacredDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]/45" />
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#D4AF37]" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]/45" />
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  containerClassName = '',
}: {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161F40] via-[#241645] to-[#0B1226] text-[#D4AF37]/80 ${containerClassName || className}`}
      >
        <Flame className="h-8 w-8 mb-2 opacity-75" />
        <span className="text-xs text-[#C9BFA7] text-center px-4 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

export function PaymentStatusText({
  status,
  lang,
}: {
  status: string;
  lang: 'hi' | 'en';
}) {
  const map: Record<string, { hi: string; en: string; cls: string }> = {
    payment_pending: {
      hi: 'भुगतान लंबित',
      en: 'Payment Pending',
      cls: 'text-[#E9CE7A]',
    },
    verification_pending: {
      hi: 'सत्यापन लंबित',
      en: 'Verification Pending',
      cls: 'text-amber-300',
    },
    verified: {
      hi: 'सत्यापित (Verified)',
      en: 'Verified',
      cls: 'text-emerald-300',
    },
    rejected: {
      hi: 'पुनः जांच आवश्यक',
      en: 'Needs Review',
      cls: 'text-rose-300',
    },
  };
  const info = map[status] || { hi: status, en: status, cls: 'text-[#C9BFA7]' };
  return <span className={`font-medium ${info.cls}`}>{lang === 'hi' ? info.hi : info.en}</span>;
}

export function BookingStatusText({
  status,
  lang,
}: {
  status: string;
  lang: 'hi' | 'en';
}) {
  const map: Record<string, { hi: string; en: string; cls: string }> = {
    pending: { hi: 'प्रतीक्षारत', en: 'Pending', cls: 'text-[#C9BFA7]' },
    confirmed: { hi: 'पुष्ट (Confirmed)', en: 'Confirmed', cls: 'text-emerald-300' },
    rescheduled: { hi: 'पुनर्निर्धारित', en: 'Rescheduled', cls: 'text-sky-300' },
    completed: { hi: 'पूर्ण (Completed)', en: 'Completed', cls: 'text-[#E9CE7A]' },
    cancelled: { hi: 'रद्द (Cancelled)', en: 'Cancelled', cls: 'text-rose-300' },
  };
  const info = map[status] || { hi: status, en: status, cls: 'text-[#C9BFA7]' };
  return <span className={`font-medium ${info.cls}`}>{lang === 'hi' ? info.hi : info.en}</span>;
}
