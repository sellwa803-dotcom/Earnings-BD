import { Bookmark, Copy, ArrowUpRight, ThumbsUp } from 'lucide-react';
import type { EarningSite } from '../types/site';
import { INVESTMENT_LABELS, STATUS_LABELS } from '../types/site';
import { formatDomain } from '../utils/storage';
import { ResilientImage } from './ResilientImage';

interface SiteCardProps {
  site: EarningSite;
  isSaved: boolean;
  isVoted: boolean;
  onToggleSave: (id: string) => void;
  onToggleVote: (id: string) => void;
  onCopyLink: (site: EarningSite) => void;
  onOpenDetail: (site: EarningSite) => void;
}

export function SiteCard({
  site,
  isSaved,
  isVoted,
  onToggleSave,
  onToggleVote,
  onCopyLink,
  onOpenDetail,
}: SiteCardProps) {
  const targetUrl = site.referralUrl?.trim() ? site.referralUrl.trim() : site.url;

  return (
    <article className="card-interactive group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
              {site.category?.trim() && (
                <>
                  <span className="font-medium text-[#334155]">{site.category}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className={site.status === 'verified' ? 'font-medium text-[#047857]' : ''}>
                {STATUS_LABELS[site.status]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{INVESTMENT_LABELS[site.investment]}</span>
            </div>

            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#0F172A]">
              <button
                type="button"
                onClick={() => onOpenDetail(site)}
                className="text-left transition-colors hover:text-[#047857] cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                {site.name}
              </button>
            </h3>

            <p className="mt-0.5 font-mono text-xs text-[#64748B] truncate">
              {formatDomain(site.url)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(site.id)}
            aria-label={isSaved ? 'সংরক্ষণ সরান' : 'সংরক্ষণ করুন'}
            aria-pressed={isSaved}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isSaved
                ? 'border-[#047857] bg-[#047857]/8 text-[#047857]'
                : 'border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <p className="mt-3.5 text-[15px] leading-relaxed text-[#475569] line-clamp-2">
          {site.description}
        </p>

        {site.taskImages && site.taskImages.length > 0 && (
          <button
            type="button"
            onClick={() => onOpenDetail(site)}
            className="mt-4 block w-full text-left group/media cursor-pointer"
          >
            <div className="grid grid-cols-3 gap-2">
              {site.taskImages.slice(0, 3).map((img, idx) => (
                <div
                  key={img.id}
                  className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F1F5F9]"
                >
                  <ResilientImage
                    src={img.url}
                    alt={img.caption || `${site.name} কাজের ছবি ${idx + 1}`}
                    fallbackTitle={site.name}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover/media:scale-[1.04]"
                  />
                  {idx === 2 && site.taskImages && site.taskImages.length > 3 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/60 text-xs font-semibold text-white tabular-nums">
                      +{site.taskImages.length - 3}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-xs font-medium text-[#64748B] group-hover/media:text-[#047857] transition-colors tabular-nums">
              কাজের ছবিসহ নির্দেশনা ({site.taskImages.length}টি ছবি)
            </p>
          </button>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#F1F5F9] pt-4 text-sm">
          <div>
            <dt className="text-xs text-[#64748B]">সম্ভাব্য আয়</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">{site.earningRange}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">সর্বনিম্ন উইথড্র</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">{site.minPayoutLabel}</dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-[#64748B] leading-relaxed">
          পেমেন্ট মাধ্যম: <span className="font-medium text-[#334155]">{site.paymentMethods.join(' · ')}</span>
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-4">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleVote(site.id)}
            aria-label="উপকারী হিসেবে পছন্দ করুন"
            aria-pressed={isVoted}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] tabular-nums ${
              isVoted
                ? 'bg-[#047857]/10 text-[#047857]'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" fill={isVoted ? 'currentColor' : 'none'} />
            <span>{site.helpfulCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onCopyLink(site)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>লিংক কপি</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDetail(site)}
            className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
          >
            বিস্তারিত
          </button>
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#047857] whitespace-nowrap shrink-0 min-h-[36px]"
          >
            <span>ভিজিট</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
