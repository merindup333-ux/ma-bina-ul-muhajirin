import { useEffect } from 'react';
import { X, Calendar, Clock, Share2, Tag } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { NewsItem } from '../types';

interface ArticleModalProps {
  article: NewsItem | null;
  onClose: () => void;
  onCopySuccess: () => void;
  onNavigatePpdb: () => void;
}

export function ArticleModal({
  article,
  onClose,
  onCopySuccess,
  onNavigatePpdb,
}: ArticleModalProps) {
  const { data } = useSiteData();

  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [article, onClose]);

  if (!article) return null;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${article.title} — ${window.location.href}`);
      onCopySuccess();
    } catch {
      onCopySuccess();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#07271E]/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-[#FBF9F4] rounded-3xl overflow-hidden shadow-2xl border border-[#E6DFCE] flex flex-col">
        {/* Image Header */}
        <div className="relative h-56 sm:h-72 shrink-0 bg-[#0B3B2E]">
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07271E]/85 via-[#07271E]/25 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup artikel"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/90 text-[#07271E] hover:bg-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-5 left-6 right-6 text-white">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C59B42] text-[#07271E] text-xs font-bold mb-2.5">
              <Tag className="w-3 h-3" />
              {article.category}
            </span>
            <h2
              id="article-modal-title"
              className="font-display text-xl sm:text-2xl font-bold leading-snug"
            >
              {article.title}
            </h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6DFCE] text-xs text-[#4E5E57]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0B3B2E]" />
                {article.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0B3B2E]" />
                {article.readTime}
              </span>
            </div>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E6DFCE] bg-white hover:bg-[#F3EFE4] text-[#0B3B2E] font-medium transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Salin Info
            </button>
          </div>

          <div className="space-y-4 text-[15px] sm:text-base leading-relaxed text-[#18221E]/90">
            {article.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E6DFCE] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#4E5E57]">
              {data.siteInfo.shortName} · {data.siteInfo.locationShort}
            </p>
            {article.category === 'Pengumuman' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigatePpdb();
                }}
                className="px-5 py-2.5 rounded-full bg-[#0B3B2E] text-white text-sm font-semibold hover:bg-[#115240] transition-colors cursor-pointer"
              >
                Menuju Formulir PPDB
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
