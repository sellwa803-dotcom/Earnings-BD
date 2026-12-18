import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  EarningSite,
  InvestmentType,
  PaymentMethod,
  TaskImage,
  VerificationStatus,
} from '../types/site';
import { PAYMENT_METHODS } from '../types/site';
import { isValidHttpUrl, normalizeUrl } from '../utils/storage';
import { TaskImageManager } from './TaskImageManager';

interface SiteModalFormProps {
  isOpen: boolean;
  editingSite: EarningSite | null;
  defaultSharedBy?: string;
  focusImages?: boolean;
  onClose: () => void;
  onSave: (site: EarningSite) => void;
}

export function SiteModalForm({
  isOpen,
  editingSite,
  defaultSharedBy = 'আমি',
  focusImages = false,
  onClose,
  onSave,
}: SiteModalFormProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [referralUrl, setReferralUrl] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [category, setCategory] = useState('');
  const [earningRange, setEarningRange] = useState('');
  const [minPayoutUsd, setMinPayoutUsd] = useState('10');
  const [minPayoutLabel, setMinPayoutLabel] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(['Payoneer']);
  const [investment, setInvestment] = useState<InvestmentType>('free');
  const [status, setStatus] = useState<VerificationStatus>('tested');
  const [description, setDescription] = useState('');
  const [tips, setTips] = useState('');
  const [sharedBy, setSharedBy] = useState('আমি');
  const [taskImages, setTaskImages] = useState<TaskImage[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const imagesSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingSite) {
      setName(editingSite.name);
      setUrl(editingSite.url);
      setReferralUrl(editingSite.referralUrl || '');
      setReferralCode(editingSite.referralCode || '');
      setCategory(editingSite.category || '');
      setEarningRange(editingSite.earningRange);
      setMinPayoutUsd(String(editingSite.minPayoutUsd));
      setMinPayoutLabel(editingSite.minPayoutLabel);
      setPaymentMethods(editingSite.paymentMethods);
      setInvestment(editingSite.investment);
      setStatus(editingSite.status);
      setDescription(editingSite.description);
      setTips(editingSite.tips);
      setSharedBy(editingSite.sharedBy);
      setTaskImages(editingSite.taskImages || []);
    } else {
      setName('');
      setUrl('');
      setReferralUrl('');
      setReferralCode('');
      setCategory('');
      setEarningRange('');
      setMinPayoutUsd('10');
      setMinPayoutLabel('');
      setPaymentMethods(['bKash / Nagad']);
      setInvestment('free');
      setStatus('new');
      setDescription('');
      setTips('');
      setSharedBy(defaultSharedBy);
      setTaskImages([]);
    }

    if (focusImages) {
      window.setTimeout(() => {
        imagesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }, [isOpen, editingSite, defaultSharedBy, focusImages]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleMethod = (method: PaymentMethod) => {
    setPaymentMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('সাইটের নাম লিখুন।');
      return;
    }
    if (!isValidHttpUrl(url)) {
      setErrorMsg('সঠিক ওয়েবসাইট লিংক দিন (যেমন: https://example.com)।');
      return;
    }
    if (referralUrl.trim() && !isValidHttpUrl(referralUrl)) {
      setErrorMsg('রেফারেল লিংকটি সঠিক ফরম্যাটে নেই।');
      return;
    }
    if (paymentMethods.length === 0) {
      setErrorMsg('অন্তত একটি পেমেন্ট মাধ্যম নির্বাচন করুন।');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('কাজের সংক্ষিপ্ত বিবরণ লিখুন।');
      return;
    }

    const numericMin = Math.max(0, Number.parseFloat(minPayoutUsd) || 0);
    const finalLabel = minPayoutLabel.trim() || (numericMin === 0 ? 'যেকোনো পরিমাণ' : `$${numericMin}`);

    const savedSite: EarningSite = {
      id: editingSite ? editingSite.id : `site-${Date.now()}`,
      name: name.trim(),
      url: normalizeUrl(url),
      referralUrl: referralUrl.trim() ? normalizeUrl(referralUrl) : undefined,
      referralCode: referralCode.trim() || undefined,
      category: category.trim() || undefined,
      earningRange: earningRange.trim() || 'দক্ষতা অনুযায়ী',
      minPayoutUsd: numericMin,
      minPayoutLabel: finalLabel,
      paymentMethods,
      investment,
      status,
      description: description.trim(),
      tips: tips.trim(),
      sharedBy: sharedBy.trim() || 'আমি',
      helpfulCount: editingSite ? editingSite.helpfulCount : 1,
      createdAt: editingSite ? editingSite.createdAt : new Date().toISOString().slice(0, 10),
      featuredImage: editingSite?.featuredImage,
      taskImages: taskImages.length > 0 ? taskImages : undefined,
    };

    onSave(savedSite);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <h2 id="site-form-title" className="font-display text-xl font-semibold text-[#0F172A]">
            {editingSite ? 'সাইটের তথ্য সম্পাদনা' : 'নতুন ইনকাম সাইট শেয়ার করুন'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {errorMsg && (
            <div role="alert" className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="site-name" className="block text-sm font-medium text-[#0F172A]">
                সাইটের নাম *
              </label>
              <input
                id="site-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: Upwork বা Microtask Pro"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>

            <div>
              <label htmlFor="site-category" className="block text-sm font-medium text-[#0F172A]">
                কাজের ধরন (ঐচ্ছিক)
              </label>
              <input
                id="site-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="নিজে লিখে দিন..."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="site-url" className="block text-sm font-medium text-[#0F172A]">
                ওয়েবসাইট লিংক *
              </label>
              <input
                id="site-url"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>

            <div>
              <label htmlFor="site-ref-url" className="block text-sm font-medium text-[#0F172A]">
                রেফারেল লিংক (ঐচ্ছিক)
              </label>
              <input
                id="site-ref-url"
                type="text"
                value={referralUrl}
                onChange={(e) => setReferralUrl(e.target.value)}
                placeholder="https://example.com/?ref=..."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="site-earning" className="block text-sm font-medium text-[#0F172A]">
                সম্ভাব্য আয়
              </label>
              <input
                id="site-earning"
                type="text"
                value={earningRange}
                onChange={(e) => setEarningRange(e.target.value)}
                placeholder="$50 – $300 / মাস"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>

            <div>
              <label htmlFor="site-min-num" className="block text-sm font-medium text-[#0F172A]">
                উইথড্র সংখ্যা ($)
              </label>
              <input
                id="site-min-num"
                type="number"
                min="0"
                step="1"
                value={minPayoutUsd}
                onChange={(e) => setMinPayoutUsd(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#0F172A] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>

            <div>
              <label htmlFor="site-min-label" className="block text-sm font-medium text-[#0F172A]">
                উইথড্র বিবরণ (ঐচ্ছিক)
              </label>
              <input
                id="site-min-label"
                type="text"
                value={minPayoutLabel}
                onChange={(e) => setMinPayoutLabel(e.target.value)}
                placeholder="যেমন: $10 বা ৫০০ টাকা"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-[#0F172A]">পেমেন্ট মাধ্যম *</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethods.includes(method);
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => toggleMethod(method)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                      active
                        ? 'border-[#047857] bg-[#047857] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#94A3B8]'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="site-investment" className="block text-sm font-medium text-[#0F172A]">
                বিনিয়োগ
              </label>
              <select
                id="site-investment"
                value={investment}
                onChange={(e) => setInvestment(e.target.value as InvestmentType)}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              >
                <option value="free">বিনামূল্যে শুরু</option>
                <option value="low">স্বল্প বিনিয়োগ</option>
              </select>
            </div>

            <div>
              <label htmlFor="site-status" className="block text-sm font-medium text-[#0F172A]">
                অভিজ্ঞতা / অবস্থা
              </label>
              <select
                id="site-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as VerificationStatus)}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              >
                <option value="verified">পেমেন্ট প্রমাণিত</option>
                <option value="tested">পরীক্ষিত সাইট</option>
                <option value="new">নতুন যুক্ত</option>
              </select>
            </div>

            <div>
              <label htmlFor="site-ref-code" className="block text-sm font-medium text-[#0F172A]">
                রেফারেল কোড
              </label>
              <input
                id="site-ref-code"
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="ঐচ্ছিক কোড"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="site-desc" className="block text-sm font-medium text-[#0F172A]">
              কাজের বিবরণ *
            </label>
            <textarea
              id="site-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="এই সাইটে কী ধরনের কাজ করতে হয় এবং কীভাবে আয় হয় তা সংক্ষেপে লিখুন..."
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="site-tips" className="block text-sm font-medium text-[#0F172A]">
                ব্যক্তিগত টিপস (ঐচ্ছিক)
              </label>
              <input
                id="site-tips"
                type="text"
                value={tips}
                onChange={(e) => setTips(e.target.value)}
                placeholder="নতুনদের জন্য আপনার পরামর্শ..."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>

            <div>
              <label htmlFor="site-shared-by" className="block text-sm font-medium text-[#0F172A]">
                শেয়ারকারীর নাম
              </label>
              <input
                id="site-shared-by"
                type="text"
                value={sharedBy}
                onChange={(e) => setSharedBy(e.target.value)}
                placeholder="আপনার নাম"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <div ref={imagesSectionRef} className="border-t border-[#E2E8F0] pt-5">
            <TaskImageManager images={taskImages} onChange={setTaskImages} />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer min-h-[40px]"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#047857] px-5 py-2 text-sm font-medium text-white hover:bg-[#065F46] cursor-pointer min-h-[40px]"
            >
              {editingSite ? 'আপডেট সংরক্ষণ করুন' : 'ডিরেক্টরিতে যোগ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
