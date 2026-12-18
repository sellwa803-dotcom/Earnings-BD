import { ArrowUpRight, Bookmark, ThumbsUp } from 'lucide-react';
import type { EarningSite } from '../types/site';
import { STATUS_LABELS } from '../types/site';
import { formatDomain } from '../utils/storage';

interface SiteTableProps {
  sites: EarningSite[];
  savedIds: Set<string>;
  votedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onToggleVote: (id: string) => void;
  onOpenDetail: (site: EarningSite) => void;
}

export function SiteTable({
  sites,
  savedIds,
  votedIds,
  onToggleSave,
  onToggleVote,
  onOpenDetail,
}: SiteTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
      <table className="w-full min-w-[780px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#475569]">
            <th className="px-4 py-3 font-medium">সাইটের নাম</th>
            <th className="px-4 py-3 font-medium">ক্যাটাগরি</th>
            <th className="px-4 py-3 font-medium">সম্ভাব্য আয়</th>
            <th className="px-4 py-3 font-medium">সর্বনিম্ন উইথড্র</th>
            <th className="px-4 py-3 font-medium">পেমেন্ট মাধ্যম</th>
            <th className="px-4 py-3 font-medium">অবস্থা</th>
            <th className="px-4 py-3 font-medium text-right">পছন্দ</th>
            <th className="px-4 py-3 font-medium text-right">অ্যাকশন</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9]">
          {sites.map((site) => {
            const isSaved = savedIds.has(site.id);
            const isVoted = votedIds.has(site.id);
            const targetUrl = site.referralUrl?.trim() ? site.referralUrl.trim() : site.url;

            return (
              <tr key={site.id} className="transition-colors hover:bg-[#F8FAFC]">
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(site)}
                    className="font-display font-semibold text-[#0F172A] hover:text-[#047857] text-left cursor-pointer"
                  >
                    {site.name}
                  </button>
                  <div className="font-mono text-xs text-[#64748B]">
                    {formatDomain(site.url)}
                    {site.taskImages && site.taskImages.length > 0 && (
                      <span className="font-sans text-[#047857]">
                        {' '}· {site.taskImages.length}টি কাজের ছবি
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[#334155] whitespace-nowrap">
                  {site.category?.trim() || '—'}
                </td>
                <td className="px-4 py-3.5 text-[#0F172A] font-medium tabular-nums whitespace-nowrap">
                  {site.earningRange}
                </td>
                <td className="px-4 py-3.5 text-[#334155] tabular-nums whitespace-nowrap">
                  {site.minPayoutLabel}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#475569] max-w-[180px] truncate">
                  {site.paymentMethods.join(', ')}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span
                    className={`text-xs font-medium ${
                      site.status === 'verified' ? 'text-[#047857]' : 'text-[#475569]'
                    }`}
                  >
                    {STATUS_LABELS[site.status]}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onToggleVote(site.id)}
                    aria-pressed={isVoted}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium tabular-nums cursor-pointer ${
                      isVoted ? 'text-[#047857] bg-[#047857]/10' : 'text-[#475569] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" fill={isVoted ? 'currentColor' : 'none'} />
                    {site.helpfulCount}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleSave(site.id)}
                      aria-label={isSaved ? 'সংরক্ষণ সরান' : 'সংরক্ষণ করুন'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#047857] text-[#047857]'
                          : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-[#0F172A] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#047857] transition-colors"
                    >
                      <span>ভিজিট</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
