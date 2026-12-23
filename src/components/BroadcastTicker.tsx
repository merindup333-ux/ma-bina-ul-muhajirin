import { useEffect, useMemo, useState } from 'react';
import { Megaphone, X, ArrowUpRight } from 'lucide-react';
import type { BroadcastConfig, BroadcastItem, BroadcastSpeed, BroadcastTheme, PublicRouteKey, RouteKey } from '../types';

const DISMISS_KEY = 'mabum_broadcast_dismissed_sig';

const THEME_STYLES: Record<
  BroadcastTheme,
  { bar: string; label: string; badge: string; divider: string; closeBtn: string; text: string }
> = {
  gold: {
    bar: 'bg-[#C59B42] text-[#07271E] border-b border-[#A88232]/40',
    label: 'bg-[#07271E] text-[#DEC07A]',
    badge: 'bg-[#07271E]/15 text-[#07271E] border border-[#07271E]/20',
    divider: 'bg-[#07271E]/35',
    closeBtn: 'hover:bg-[#07271E]/15 text-[#07271E]',
    text: 'text-[#07271E]',
  },
  emerald: {
    bar: 'bg-[#115240] text-[#FBF9F4] border-b border-[#DEC07A]/25',
    label: 'bg-[#C59B42] text-[#07271E]',
    badge: 'bg-[#DEC07A]/20 text-[#F4E7C1] border border-[#DEC07A]/35',
    divider: 'bg-[#DEC07A]/50',
    closeBtn: 'hover:bg-white/15 text-[#F4E7C1]',
    text: 'text-[#FBF9F4]',
  },
  deep: {
    bar: 'bg-[#051E17] text-[#F4E7C1] border-b border-[#C59B42]/40',
    label: 'bg-[#C59B42] text-[#07271E]',
    badge: 'bg-[#C59B42]/20 text-[#DEC07A] border border-[#DEC07A]/35',
    divider: 'bg-[#DEC07A]/45',
    closeBtn: 'hover:bg-white/15 text-[#DEC07A]',
    text: 'text-[#F4E7C1]',
  },
  crimson: {
    bar: 'bg-[#7F1D1D] text-white border-b border-[#FCA5A5]/25',
    label: 'bg-white text-[#7F1D1D]',
    badge: 'bg-white/15 text-white border border-white/30',
    divider: 'bg-white/40',
    closeBtn: 'hover:bg-white/15 text-white',
    text: 'text-white',
  },
};

const SPEED_PX_PER_SEC: Record<BroadcastSpeed, number> = {
  slow: 22,
  normal: 36,
  fast: 58,
};

interface BroadcastTickerProps {
  config: BroadcastConfig;
  onNavigate?: (route: RouteKey) => void;
  previewMode?: boolean;
}

export function BroadcastTicker({
  config,
  onNavigate,
  previewMode = false,
}: BroadcastTickerProps) {
  const activeItems = useMemo(
    () => config.items.filter((item) => item.enabled && item.text.trim().length > 0),
    [config.items]
  );

  // Reset dismissal if the active messages change
  const signature = useMemo(
    () => activeItems.map((i) => `${i.id}:${i.badge}:${i.text}`).join('|'),
    [activeItems]
  );

  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (previewMode) {
      setDismissed(false);
      return;
    }
    try {
      const saved = sessionStorage.getItem(DISMISS_KEY);
      setDismissed(saved === signature && signature.length > 0);
    } catch {
      setDismissed(false);
    }
  }, [signature, previewMode]);

  if (!config.enabled && !previewMode) return null;
  if (activeItems.length === 0) {
    if (!previewMode) return null;
    return (
      <div className="px-4 py-2.5 rounded-xl bg-[#F3EFE4] border border-[#E6DFCE] text-xs text-[#4E5E57]">
        Tidak ada pesan broadcast aktif untuk ditampilkan.
      </div>
    );
  }
  if (dismissed && !previewMode) return null;

  const theme = THEME_STYLES[config.theme] ?? THEME_STYLES.gold;
  // Estimate track pixel width so reading pace stays genuinely steady and unhurried
  const estimatedWidthPx = activeItems.reduce(
    (sum, item) => sum + (item.text.length + item.badge.length) * 7.2 + 120,
    0
  );
  const pxPerSec = SPEED_PX_PER_SEC[config.speed] ?? SPEED_PX_PER_SEC.slow;
  const durationSec = Math.max(24, Math.round(estimatedWidthPx / pxPerSec));

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, signature);
    } catch {
      // ignore
    }
  };

  const renderItem = (item: BroadcastItem, keyPrefix: string) => {
    const content = (
      <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
        {item.badge.trim() && (
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.12em] leading-none shrink-0 ${theme.badge}`}
          >
            {item.badge}
          </span>
        )}
        <span className={`text-xs sm:text-[13px] font-semibold tracking-tight ${theme.text}`}>
          {item.text}
        </span>
        {item.linkType !== 'none' && item.linkTarget.trim() && (
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-80" />
        )}
      </span>
    );

    const separator = (
      <span
        aria-hidden="true"
        className={`inline-block h-1.5 w-1.5 rounded-full mx-7 shrink-0 ${theme.divider}`}
      />
    );

    if (item.linkType === 'route' && item.linkTarget.trim() && onNavigate && !previewMode) {
      return (
        <span key={`${keyPrefix}-${item.id}`} className="inline-flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(item.linkTarget as PublicRouteKey)}
            className="inline-flex items-center hover:underline underline-offset-2 cursor-pointer"
          >
            {content}
          </button>
          {separator}
        </span>
      );
    }

    if (item.linkType === 'url' && item.linkTarget.trim() && !previewMode) {
      return (
        <span key={`${keyPrefix}-${item.id}`} className="inline-flex items-center shrink-0">
          <a
            href={item.linkTarget}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center hover:underline underline-offset-2"
          >
            {content}
          </a>
          {separator}
        </span>
      );
    }

    return (
      <span key={`${keyPrefix}-${item.id}`} className="inline-flex items-center shrink-0">
        {content}
        {separator}
      </span>
    );
  };

  return (
    <div
      role="region"
      aria-label="Pengumuman Broadcast"
      className={`relative overflow-hidden no-print ${theme.bar} ${
        previewMode ? 'rounded-xl shadow-sm' : ''
      } ${config.pauseOnHover ? 'broadcast-pause-hover' : ''}`}
    >
      <div
        className={`${
          previewMode ? 'px-2.5' : 'max-w-7xl mx-auto px-3 sm:px-6 lg:px-8'
        } h-9 sm:h-10 flex items-center gap-3`}
      >
        {/* Fixed Left Label */}
        {config.label.trim() && (
          <span
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] leading-none shadow-sm z-10 ${theme.label}`}
          >
            <Megaphone className="w-3 h-3 shrink-0" />
            <span className="hidden xs:inline sm:inline">{config.label}</span>
          </span>
        )}

        {/* Scrolling Marquee Window */}
        <div className="flex-1 min-w-0 overflow-hidden relative">
          <div
            className="broadcast-track items-center"
            style={{ animationDuration: `${durationSec}s` }}
          >
            <div className="flex items-center shrink-0">
              {activeItems.map((item) => renderItem(item, 'a'))}
            </div>
            <div className="flex items-center shrink-0" aria-hidden="true">
              {activeItems.map((item) => renderItem(item, 'b'))}
            </div>
          </div>
        </div>

        {/* Optional Dismiss Button */}
        {config.dismissible && !previewMode && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup pengumuman broadcast"
            className={`shrink-0 h-7 w-7 rounded-full flex items-center justify-center transition-colors cursor-pointer z-10 ${theme.closeBtn}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
