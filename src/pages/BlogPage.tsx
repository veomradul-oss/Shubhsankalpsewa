import React, { useState } from 'react';
import { ArrowLeft, Share2, Copy, MessageCircle } from 'lucide-react';
import { SafeImage } from '../components/MandalaArtwork.tsx';
import { BLOG_CATEGORIES } from '../lib/constants.ts';
import type { AppRoute, BlogItem, Lang } from '../types.ts';

interface BlogPageProps {
  lang: Lang;
  blogs: BlogItem[];
  detailSlug?: string;
  navigate: (route: AppRoute) => void;
}

export function BlogPage({ lang, blogs, detailSlug, navigate }: BlogPageProps) {
  const [category, setCategory] = useState('all');
  const [copied, setCopied] = useState(false);

  if (detailSlug) {
    const post = blogs.find((b) => b.slug === detailSlug);
    if (!post) {
      return (
        <main className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="font-display text-3xl text-[#FFF8E7]">
            {lang === 'hi' ? 'लेख नहीं मिला' : 'Article not found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate({ page: 'blog' })}
            className="mt-6 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070C1D]"
          >
            {lang === 'hi' ? 'सभी लेख देखें' : 'Back to Blog'}
          </button>
        </main>
      );
    }

    const shareUrl = `${window.location.origin}/blog/${post.slug}`;
    const shareTitle = lang === 'hi' ? post.titleHi : post.titleEn;

    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate({ page: 'blog' })}
          className="inline-flex items-center gap-2 text-sm text-[#E9CE7A] hover:text-[#FFF5D1] mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'सभी ब्लॉग लेख' : 'All Articles'}
        </button>

        <article className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9BFA7]">
            <span className="text-[#E9CE7A] font-medium">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
            <span aria-hidden="true">·</span>
            <span>{post.authorName}</span>
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight text-[#FFF8E7] sm:text-5xl">
            {shareTitle}
          </h1>

          <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl temple-glass">
            <SafeImage src={post.imageUrl} alt={shareTitle} className="h-full w-full object-cover" />
          </div>

          <div className="rounded-2xl temple-glass p-6 sm:p-10 space-y-4 text-sm leading-relaxed text-[#E7E0CF] sm:text-base whitespace-pre-line">
            {lang === 'hi' ? post.contentHi : post.contentEn}
          </div>

          {/* Social Share Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D4AF37]/20 pt-6">
            <div className="flex items-center gap-2 text-sm text-[#C9BFA7]">
              <Share2 className="h-4 w-4 text-[#D4AF37]" />
              <span>{lang === 'hi' ? 'इस लेख को साझा करें:' : 'Share this article:'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${shareTitle} — ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 px-3 py-2 text-emerald-200 hover:bg-emerald-900/40"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#D4AF37]/30 px-3 py-2 text-[#F7F1E3] hover:bg-[#D4AF37]/15"
              >
                X / Twitter
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl).catch(() => undefined);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 px-3 py-2 text-[#E9CE7A] hover:bg-[#D4AF37]/15"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? (lang === 'hi' ? 'कॉपी हुआ' : 'Copied') : lang === 'hi' ? 'लिंक कॉपी' : 'Copy Link'}
              </button>
            </div>
          </div>
        </article>
      </main>
    );
  }

  const filtered =
    category === 'all' ? blogs : blogs.filter((b) => b.category === category);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-medium text-[#E9CE7A]">
          {lang === 'hi' ? 'उपाय एवं वैदिक ज्ञानकोश' : 'Remedies & Astrology Blog'}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#FFF8E7] sm:text-5xl">
          {lang === 'hi' ? 'ज्योतिष लेख, गोचर एवं आध्यात्मिक उपाय' : 'Insights on Transits, Dasha & Remedies'}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat.id
                ? 'bg-[#D4AF37] text-[#070C1D]'
                : 'border border-[#D4AF37]/25 bg-[#0D1530]/60 text-[#E3DAC5] hover:border-[#D4AF37]/50'
            }`}
          >
            {lang === 'hi' ? cat.labelHi : cat.labelEn}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => (
          <article
            key={post.id}
            onClick={() => navigate({ page: 'blog-detail', slug: post.slug })}
            className="group cursor-pointer overflow-hidden rounded-xl temple-glass temple-glass-hover flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#0D1530]">
              <SafeImage
                src={post.imageUrl}
                alt={lang === 'hi' ? post.titleHi : post.titleEn}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-xs text-[#C9BFA7] mb-2">
                  <span className="text-[#E9CE7A]">{post.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{post.publishedAt}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </p>
                <h2 className="font-display text-xl font-semibold text-[#FFF8E7] group-hover:text-[#E9CE7A] transition-colors">
                  {lang === 'hi' ? post.titleHi : post.titleEn}
                </h2>
                <p className="mt-2 text-sm text-[#C9BFA7] line-clamp-2">
                  {lang === 'hi' ? post.excerptHi : post.excerptEn}
                </p>
              </div>
              <span className="mt-4 inline-block text-xs font-semibold text-[#D4AF37]">
                {lang === 'hi' ? 'पूरा लेख पढ़ें →' : 'Read Article →'}
              </span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
