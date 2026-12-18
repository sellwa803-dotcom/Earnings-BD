import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Copy,
  ImagePlus,
  Pencil,
  Share2,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import type { EarningSite } from '../types/site';
import { INVESTMENT_LABELS, STATUS_LABELS } from '../types/site';
import { buildSharePostText, formatBengaliDate, formatDomain } from '../utils/storage';
import { ResilientImage } from './ResilientImage';
import { ImageLightbox } from './ImageLightbox';

interface SiteDetailDrawerProps {
  site: EarningSite | null;
  isSaved: boolean;
  isVoted: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onToggleVote: (id: string) => void;
  onCopyText: (text: string, message: string) => void;
  onEdit?: (site: EarningSite, focusImages?: boolean) => void;
  onDelete?: (id: string) => void;
  readOnly?: boolean;
}

export function SiteDetailDrawer({
  site,
  isSaved,
  isVoted,
  onClose,
  onToggleSave,
  onToggleVote,
  onCopyText,
  onEdit,
  onDelete,
  readOnly = true,
}: SiteDetailDrawerProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setConfirmDelete(false);
    setLightboxIndex(null);
  }, [site?.id]);

  useEffect(() => {
    if (!site) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex === null) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [site, onClose, lightboxIndex]);

  if (!site) return null;

  const targetUrl = site.referralUrl?.trim() ? site.referralUrl.trim() : site.url;
  const shareText = buildSharePostText(site);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[500px] flex-col bg-white border-l border-[#E2E8F0]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <span className="text-xs font-medium text-[#64748B]">সাইটের বিস্তারিত তথ্য</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
              {site.category?.trim() && (
                <>
                  <span>{site.category}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className={site.status === 'verified' ? 'font-medium text-[#047857]' : ''}>
                {STATUS_LABELS[site.status]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{INVESTMENT_LABELS[site.investment]}</span>
            </div>

            <h2 id="detail-drawer-title" className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
              {site.name}
            </h2>

            <p className="mt-1 font-mono text-sm text-[#475569]">{formatDomain(site.url)}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#065F46] transition-colors min-h-[40px]"
              >
                <span>ওয়েবসাইট ভিজিট করুন</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => onToggleSave(site.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer min-h-[40px] ${
                  isSaved
                    ? 'border-[#047857] bg-[#047857]/8 text-[#047857]'
                    : 'border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'সংরক্ষিত' : 'সংরক্ষণ'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleVote(site.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium tabular-nums transition-colors cursor-pointer min-h-[40px] ${
                  isVoted
                    ? 'border-[#047857] bg-[#047857]/8 text-[#047857]'
                    : 'border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <ThumbsUp className="h-4 w-4" fill={isVoted ? 'currentColor' : 'none'} />
                <span>{site.helpfulCount}</span>
              </button>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-5">
            <h3 className="font-display text-base font-semibold text-[#0F172A]">কাজের বিবরণ</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#334155]">{site.description}</p>
          </div>

          <div className="border-t border-[#E2E8F0] pt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                কী কাজ করবেন (ছবিসহ গাইড)
              </h3>
              {!readOnly && onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(site, true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#047857] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{site.taskImages?.length ? 'ছবি পরিবর্তন' : 'ছবি যোগ করুন'}</span>
                </button>
              )}
            </div>

            {site.taskImages && site.taskImages.length > 0 ? (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {site.taskImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-left transition-colors hover:border-[#047857]/60 cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0]/60">
                      <ResilientImage
                        src={img.url}
                        alt={img.caption || `${site.name} কাজের ছবি ${idx + 1}`}
                        fallbackTitle={`ছবি ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="px-3 py-2 text-xs leading-relaxed text-[#334155]">
                      {img.caption.trim() || `কাজের নমুনা ${idx + 1} (বড় করে দেখতে ক্লিক করুন)`}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#64748B]">
                এই সাইটে এখনো কাজের কোনো স্ক্রিনশট বা নির্দেশনা ছবি যোগ করা হয়নি।
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-[#E2E8F0] pt-5 text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">সম্ভাব্য আয়</dt>
              <dd className="mt-1 font-medium text-[#0F172A] tabular-nums">{site.earningRange}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">সর্বনিম্ন উইথড্র</dt>
              <dd className="mt-1 font-medium text-[#0F172A] tabular-nums">{site.minPayoutLabel}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-[#64748B]">পেমেন্ট মাধ্যম</dt>
              <dd className="mt-1 text-[#0F172A]">{site.paymentMethods.join(' · ')}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">শেয়ার করেছেন</dt>
              <dd className="mt-1 text-[#0F172A]">{site.sharedBy}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">যুক্ত করার তারিখ</dt>
              <dd className="mt-1 text-[#0F172A] tabular-nums">{formatBengaliDate(site.createdAt)}</dd>
            </div>
          </dl>

          {site.tips.trim() && (
            <div className="border-t border-[#E2E8F0] pt-5">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">শুরু করার পরামর্শ</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#475569]">{site.tips}</p>
            </div>
          )}

          {site.referralCode?.trim() && (
            <div className="border-t border-[#E2E8F0] pt-5">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">রেফারেল কোড</h3>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5">
                <code className="font-mono text-sm font-medium text-[#0F172A] select-all">
                  {site.referralCode}
                </code>
                <button
                  type="button"
                  onClick={() => onCopyText(site.referralCode || '', 'রেফারেল কোড কপি হয়েছে')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] hover:text-[#065F46] cursor-pointer whitespace-nowrap"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>কপি</span>
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-[#E2E8F0] pt-5">
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              অন্যদের সাথে শেয়ার করুন
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              ফেসবুক, টেলিগ্রাম বা হোয়াটসঅ্যাপে পোস্ট করার জন্য গোছানো বাংলা বিবরণ কপি করুন।
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onCopyText(shareText, 'শেয়ার করার সম্পূর্ণ পোস্ট কপি হয়েছে')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#047857] transition-colors cursor-pointer min-h-[38px]"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>পোস্ট টেক্সট কপি করুন</span>
              </button>
              <button
                type="button"
                onClick={() => onCopyText(targetUrl, 'ওয়েবসাইট লিংক কপি হয়েছে')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer min-h-[38px]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>শুধু লিংক কপি</span>
              </button>
            </div>
          </div>
        </div>

        {!readOnly && onEdit && onDelete && (
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
            {!confirmDelete ? (
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onEdit(site)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer min-h-[40px]"
                >
                  <Pencil className="h-4 w-4" />
                  <span>সম্পাদনা</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer min-h-[40px]"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>মুছে ফেলুন</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#991B1B]">
                  নিশ্চিতভাবে মুছে ফেলবেন?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] cursor-pointer min-h-[36px]"
                  >
                    না
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(site.id);
                      onClose();
                    }}
                    className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C] cursor-pointer min-h-[36px]"
                  >
                    হ্যাঁ, মুছুন
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {site.taskImages && site.taskImages.length > 0 && (
        <ImageLightbox
          images={site.taskImages}
          activeIndex={lightboxIndex}
          siteName={site.name}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={(idx) => setLightboxIndex(idx)}
        />
      )}
    </div>
  );
}
