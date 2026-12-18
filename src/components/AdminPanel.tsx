import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  ListChecks,
  Lock,
  Menu,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  EarningSite,
  SiteSettings,
  VerificationStatus,
} from '../types/site';
import {
  DEFAULT_SITE_SETTINGS,
  STATUS_LABELS,
} from '../types/site';
import {
  buildSharePostText,
  exportSitesToJson,
  formatBengaliDate,
  formatDomain,
  isValidHttpUrl,
  normalizeUrl,
  parseImportedSites,
} from '../utils/storage';

type AdminTab = 'overview' | 'sites' | 'bulk' | 'settings';

interface AdminPanelProps {
  sites: EarningSite[];
  settings: SiteSettings;
  isUnlocked: boolean;
  onUnlock: () => void;
  onExitAdmin: () => void;
  onOpenAddModal: () => void;
  onOpenEditModal: (site: EarningSite, focusImages?: boolean) => void;
  onUpdateStatus: (ids: string[], status: VerificationStatus) => void;
  onDeleteSites: (ids: string[]) => void;
  onDuplicateSite: (site: EarningSite) => void;
  onBulkAddSites: (newSites: EarningSite[]) => void;
  onImportSites: (imported: EarningSite[]) => void;
  onResetDefaults: () => void;
  onUpdateSettings: (next: SiteSettings) => void;
  onCopyText: (text: string, message: string) => void;
}

export function AdminPanel({
  sites,
  settings,
  isUnlocked,
  onUnlock,
  onExitAdmin,
  onOpenAddModal,
  onOpenEditModal,
  onUpdateStatus,
  onDeleteSites,
  onDuplicateSite,
  onBulkAddSites,
  onImportSites,
  onResetDefaults,
  onUpdateSettings,
  onCopyText,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // PIN lock state
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState('');

  // Management table filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Bulk add state
  const [bulkLines, setBulkLines] = useState('');
  const [bulkLabel, setBulkLabel] = useState('');
  const [bulkStatus, setBulkStatus] = useState<VerificationStatus>('new');
  const [bulkError, setBulkError] = useState('');

  // Settings draft state
  const [draftEyebrow, setDraftEyebrow] = useState(settings.heroEyebrow);
  const [draftTitle, setDraftTitle] = useState(settings.heroTitle);
  const [draftSubtitle, setDraftSubtitle] = useState(settings.heroSubtitle);
  const [draftSharedBy, setDraftSharedBy] = useState(settings.defaultSharedBy);
  const [draftPin, setDraftPin] = useState(settings.adminPin);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftEyebrow(settings.heroEyebrow);
    setDraftTitle(settings.heroTitle);
    setDraftSubtitle(settings.heroSubtitle);
    setDraftSharedBy(settings.defaultSharedBy);
    setDraftPin(settings.adminPin);
  }, [settings]);

  const metrics = useMemo(() => {
    const verified = sites.filter((s) => s.status === 'verified').length;
    const tested = sites.filter((s) => s.status === 'tested').length;
    const pending = sites.filter((s) => s.status === 'new').length;
    const totalHelpful = sites.reduce((sum, s) => sum + s.helpfulCount, 0);
    return { total: sites.length, verified, tested, pending, totalHelpful };
  }, [sites]);

  const pendingSites = useMemo(
    () => sites.filter((s) => s.status !== 'verified').slice(0, 5),
    [sites]
  );

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sites.filter((site) => {
      if (statusFilter !== 'all' && site.status !== statusFilter) return false;
      if (q) {
        const hay = `${site.name} ${site.url} ${site.category || ''} ${site.sharedBy} ${site.description} ${site.paymentMethods.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sites, searchQuery, statusFilter]);

  const allFilteredSelected =
    filteredSites.length > 0 && filteredSites.every((s) => selectedIds.has(s.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredSites.map((s) => s.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleUnlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pinAttempt.trim() === settings.adminPin) {
      setPinError('');
      setPinAttempt('');
      onUnlock();
    } else {
      setPinError('পিন নম্বরটি সঠিক নয়। আবার চেষ্টা করুন।');
    }
  };

  const handleBulkParseSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBulkError('');
    const lines = bulkLines
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setBulkError('অন্তত একটি সাইটের তথ্য লিখুন।');
      return;
    }

    const created: EarningSite[] = [];
    const invalidLines: number[] = [];

    lines.forEach((line, idx) => {
      const parts = line.split('|').map((p) => p.trim());
      const siteName = parts[0] || '';
      const rawUrl = parts[1] || '';
      const earning = parts[2] || 'দক্ষতা অনুযায়ী';
      const desc = parts[3] || `${siteName} — অনলাইন আয়ের ওয়েবসাইট।`;

      if (!siteName || !isValidHttpUrl(rawUrl)) {
        invalidLines.push(idx + 1);
        return;
      }

      created.push({
        id: `site-${Date.now()}-${idx}`,
        name: siteName,
        url: normalizeUrl(rawUrl),
        category: bulkLabel.trim() || undefined,
        earningRange: earning,
        minPayoutUsd: 10,
        minPayoutLabel: '$10',
        paymentMethods: ['Payoneer'],
        investment: 'free',
        status: bulkStatus,
        description: desc,
        tips: '',
        sharedBy: settings.defaultSharedBy || 'এডমিন',
        helpfulCount: 1,
        createdAt: new Date().toISOString().slice(0, 10),
      });
    });

    if (created.length === 0) {
      setBulkError('কোনো সঠিক লাইন পাওয়া যায়নি। ফরম্যাট: নাম | https://link.com | সম্ভাব্য আয় | বিবরণ');
      return;
    }

    onBulkAddSites(created);
    setBulkLines('');
    if (invalidLines.length > 0) {
      setBulkError(`লাইন ${invalidLines.join(', ')} বাদ পড়েছে (সঠিক লিংক ছিল না)।`);
    } else {
      setActiveTab('sites');
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const cleanPin = draftPin.replace(/\s+/g, '');
    onUpdateSettings({
      heroEyebrow: draftEyebrow.trim() || DEFAULT_SITE_SETTINGS.heroEyebrow,
      heroTitle: draftTitle.trim() || DEFAULT_SITE_SETTINGS.heroTitle,
      heroSubtitle: draftSubtitle.trim() || DEFAULT_SITE_SETTINGS.heroSubtitle,
      defaultSharedBy: draftSharedBy.trim() || DEFAULT_SITE_SETTINGS.defaultSharedBy,
      adminPin: cleanPin,
    });
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const parsed = parseImportedSites(text);
      if (!parsed) {
        setImportError('সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন।');
        return;
      }
      onImportSites(parsed);
    } catch {
      setImportError('ফাইলটি পড়া যায়নি।');
    }
  };

  // PIN Lock Gate if a local PIN is set and session is locked
  if (settings.adminPin && !isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F8] px-4 py-12">
        <div className="w-full max-w-[400px] rounded-2xl border border-[#E2E8F0] bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
            ধন্যবাদ লক করা আছে
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            চালিয়ে যেতে আপনার নির্ধারিত ব্রাউজার পিন নম্বর লিখুন।
          </p>

          <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-pin-input" className="block text-sm font-medium text-[#0F172A]">
                পিন নম্বর
              </label>
              <input
                id="admin-pin-input"
                type="password"
                inputMode="numeric"
                value={pinAttempt}
                onChange={(e) => setPinAttempt(e.target.value)}
                placeholder="পিন লিখুন"
                autoFocus
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 font-mono text-base tracking-widest text-[#0F172A] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>

            {pinError && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#065F46] cursor-pointer min-h-[42px]"
            >
              প্রবেশ করুন
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>মূল সাইটে ফিরে যান</span>
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'sites', label: 'সাইট ম্যানেজমেন্ট', icon: ListChecks },
    { id: 'bulk', label: 'বাল্ক যোগ করুন', icon: Plus },
    { id: 'settings', label: 'সেটিংস ও ব্যাকআপ', icon: Settings },
  ];

  const tabTitles: Record<AdminTab, string> = {
    overview: 'ওভারভিউ',
    sites: 'সাইট ম্যানেজমেন্ট',
    bulk: 'একসাথে একাধিক সাইট যোগ',
    settings: 'সেটিংস ও ব্যাকআপ',
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7F8] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[250px] shrink-0 flex-col border-r border-[#E2E8F0] bg-white">
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
          <span className="font-display text-xl font-bold text-[#0F172A]">আয়পথ</span>
          <span className="text-xs font-medium text-[#64748B]">ধন্যবাদ</span>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="ধন্যবাদ মেনু">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#047857]/10 text-[#047857]'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E2E8F0] p-4 space-y-3">
          <p className="text-xs leading-relaxed text-[#64748B]">
            ডেটা এই ব্রাউজারে সংরক্ষিত থাকে। নিয়মিত ব্যাকআপ ডাউনলোড করে রাখুন।
          </p>
          <button
            type="button"
            onClick={onExitAdmin}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer min-h-[38px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>পাবলিক সাইট দেখুন</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#0F172A]/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="flex h-full w-[260px] flex-col bg-white border-r border-[#E2E8F0]">
            <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
              <span className="font-display text-xl font-bold text-[#0F172A]">ধন্যবাদ</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="p-2 text-[#475569]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer ${
                      active ? 'bg-[#047857]/10 text-[#047857]' : 'text-[#475569]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-[#E2E8F0] p-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onExitAdmin();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-medium text-[#0F172A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>পাবলিক সাইট দেখুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="ধন্যবাদ মেনু খুলুন"
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={onExitAdmin}
                className="hidden sm:inline text-[#64748B] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                আয়পথ
              </button>
              <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">
                /
              </span>
              <span className="font-display text-base font-semibold text-[#0F172A] truncate">
                ধন্যবাদ · {tabTitles[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap min-h-[38px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>সাইট দেখুন</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#065F46] cursor-pointer whitespace-nowrap min-h-[38px]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>নতুন সাইট</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-8">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A]">
                  ডিরেক্টরি সারসংক্ষেপ
                </h1>
                <p className="mt-1 text-sm text-[#475569]">
                  শেয়ার করা সাইটগুলোর অবস্থা, ক্যাটাগরি অনুপাত ও দ্রুত যাচাইকরণ।
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <dt className="text-xs text-[#64748B]">মোট সাইট</dt>
                  <dd className="mt-1 font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                    {metrics.total}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <dt className="text-xs text-[#64748B]">পেমেন্ট প্রমাণিত</dt>
                  <dd className="mt-1 font-display text-3xl font-bold text-[#047857] tabular-nums">
                    {metrics.verified}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <dt className="text-xs text-[#64748B]">পরীক্ষিত / নতুন</dt>
                  <dd className="mt-1 font-display text-3xl font-bold text-[#D97706] tabular-nums">
                    {metrics.tested + metrics.pending}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <dt className="text-xs text-[#64748B]">মোট পছন্দ (ভোট)</dt>
                  <dd className="mt-1 font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                    {metrics.totalHelpful}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    যাচাইয়ের অপেক্ষায় থাকা সাইট
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sites')}
                    className="text-xs font-medium text-[#047857] hover:underline cursor-pointer"
                  >
                    সবগুলো দেখুন
                  </button>
                </div>

                {pendingSites.length === 0 ? (
                  <p className="mt-6 text-sm text-[#475569]">
                    {sites.length === 0
                      ? 'এখনো কোনো সাইট যোগ করা হয়নি। উপরের "নতুন সাইট" বাটনে ক্লিক করে শুরু করুন।'
                      : 'সব সাইট ইতিমধ্যেই পেমেন্ট প্রমাণিত হিসেবে চিহ্নিত আছে।'}
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#F1F5F9]">
                    {pendingSites.map((site) => (
                      <li
                        key={site.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-[#0F172A] truncate">
                            {site.name}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {site.category?.trim() ? `${site.category} · ` : ''}
                            {STATUS_LABELS[site.status]} ·{' '}
                            <span className="font-mono">{formatDomain(site.url)}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateStatus([site.id], 'verified')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#047857]/10 px-2.5 py-1.5 text-xs font-medium text-[#047857] hover:bg-[#047857] hover:text-white transition-colors cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>প্রমাণিত করুন</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenEditModal(site)}
                            aria-label={`${site.name} সম্পাদনা`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* SITES MANAGEMENT TAB */}
          {activeTab === 'sites' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#0F172A]">
                    সাইট ম্যানেজমেন্ট
                  </h1>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    মোট <span className="tabular-nums font-medium text-[#0F172A]">{filteredSites.length}</span>টি সাইট প্রদর্শিত হচ্ছে
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="খুঁজুন..."
                      className="w-48 rounded-lg border border-[#CBD5E1] bg-white py-2 pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#047857] focus:outline-none"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | 'all')}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#334155]"
                  >
                    <option value="all">সব অবস্থা</option>
                    <option value="verified">পেমেন্ট প্রমাণিত</option>
                    <option value="tested">পরীক্ষিত সাইট</option>
                    <option value="new">নতুন যুক্ত</option>
                  </select>
                </div>
              </div>

              {selectedIds.size > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#047857]/30 bg-[#047857]/6 px-4 py-3 text-xs">
                  <span className="font-medium text-[#065F46] tabular-nums">
                    {selectedIds.size}টি সাইট নির্বাচিত
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(Array.from(selectedIds), 'verified');
                        setSelectedIds(new Set());
                      }}
                      className="rounded-md bg-[#047857] px-3 py-1.5 font-medium text-white hover:bg-[#065F46] cursor-pointer"
                    >
                      পেমেন্ট প্রমাণিত করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(Array.from(selectedIds), 'tested');
                        setSelectedIds(new Set());
                      }}
                      className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      পরীক্ষিত করুন
                    </button>
                    {!confirmBulkDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmBulkDelete(true)}
                        className="rounded-md border border-[#DC2626]/40 bg-white px-3 py-1.5 font-medium text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        মুছে ফেলুন
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSites(Array.from(selectedIds));
                            setSelectedIds(new Set());
                            setConfirmBulkDelete(false);
                          }}
                          className="rounded-md bg-[#DC2626] px-3 py-1.5 font-medium text-white cursor-pointer"
                        >
                          হ্যাঁ, মুছুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmBulkDelete(false)}
                          className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[#334155] cursor-pointer"
                        >
                          না
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#475569]">
                      <th className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={allFilteredSelected}
                          onChange={toggleSelectAll}
                          aria-label="সবগুলো নির্বাচন করুন"
                          className="h-4 w-4 accent-[#047857] cursor-pointer"
                        />
                      </th>
                      <th className="px-3 py-3 font-medium">সাইট</th>
                      <th className="px-3 py-3 font-medium">ক্যাটাগরি</th>
                      <th className="px-3 py-3 font-medium">কাজের ছবি</th>
                      <th className="px-3 py-3 font-medium">অবস্থা</th>
                      <th className="px-3 py-3 font-medium">তারিখ</th>
                      <th className="px-3 py-3 font-medium text-right">পছন্দ</th>
                      <th className="px-4 py-3 font-medium text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredSites.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-12 text-center text-sm text-[#64748B]">
                          কোনো সাইট পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      filteredSites.map((site) => (
                        <tr key={site.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(site.id)}
                              onChange={() => toggleSelectRow(site.id)}
                              aria-label={`${site.name} নির্বাচন করুন`}
                              className="h-4 w-4 accent-[#047857] cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <div className="font-display font-semibold text-[#0F172A]">
                              {site.name}
                            </div>
                            <a
                              href={site.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-xs text-[#64748B] hover:text-[#047857]"
                            >
                              <span>{formatDomain(site.url)}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </td>
                          <td className="px-3 py-3 text-xs text-[#334155] whitespace-nowrap">
                            {site.category?.trim() || '—'}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenEditModal(site, true)}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium cursor-pointer tabular-nums transition-colors ${
                                site.taskImages && site.taskImages.length > 0
                                  ? 'border-[#047857]/40 bg-[#047857]/5 text-[#047857] hover:bg-[#047857] hover:text-white'
                                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#047857] hover:text-[#047857]'
                              }`}
                            >
                              <ImagePlus className="h-3 w-3" />
                              <span>
                                {site.taskImages && site.taskImages.length > 0
                                  ? `${site.taskImages.length}টি ছবি`
                                  : 'ছবি যোগ'}
                              </span>
                            </button>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <select
                              aria-label={`${site.name}-এর অবস্থা`}
                              value={site.status}
                              onChange={(e) =>
                                onUpdateStatus([site.id], e.target.value as VerificationStatus)
                              }
                              className={`rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-medium focus:border-[#047857] focus:outline-none ${
                                site.status === 'verified' ? 'text-[#047857]' : 'text-[#334155]'
                              }`}
                            >
                              <option value="verified">পেমেন্ট প্রমাণিত</option>
                              <option value="tested">পরীক্ষিত সাইট</option>
                              <option value="new">নতুন যুক্ত</option>
                            </select>
                          </td>
                          <td className="px-3 py-3 text-xs text-[#475569] tabular-nums whitespace-nowrap">
                            {formatBengaliDate(site.createdAt)}
                          </td>
                          <td className="px-3 py-3 text-right text-xs font-medium text-[#0F172A] tabular-nums">
                            {site.helpfulCount}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {pendingDeleteId === site.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteSites([site.id]);
                                    setPendingDeleteId(null);
                                  }}
                                  className="rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                                >
                                  মুছুন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(null)}
                                  className="rounded-md border border-[#CBD5E1] px-2 py-1 text-xs text-[#334155] cursor-pointer"
                                >
                                  না
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  title="পোস্ট কপি করুন"
                                  onClick={() =>
                                    onCopyText(
                                      buildSharePostText(site),
                                      `${site.name}-এর শেয়ার পোস্ট কপি হয়েছে`
                                    )
                                  }
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] hover:text-[#047857] cursor-pointer"
                                >
                                  <Share2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="ক্লোন করুন"
                                  onClick={() => onDuplicateSite(site)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="সম্পাদনা"
                                  onClick={() => onOpenEditModal(site)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="মুছে ফেলুন"
                                  onClick={() => setPendingDeleteId(site.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BULK ADD TAB */}
          {activeTab === 'bulk' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A]">
                  একসাথে একাধিক সাইট যোগ করুন
                </h1>
                <p className="mt-1 text-sm text-[#475569]">
                  প্রতি লাইনে একটি করে সাইট লিখুন। ফরম্যাট:{' '}
                  <code className="rounded bg-[#E2E8F0]/70 px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
                    নাম | https://link.com | সম্ভাব্য আয় | সংক্ষিপ্ত বিবরণ
                  </code>
                </p>
              </div>

              <form onSubmit={handleBulkParseSubmit} className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bulk-label" className="block text-sm font-medium text-[#0F172A]">
                      কাজের ধরন (ঐচ্ছিক)
                    </label>
                    <input
                      id="bulk-label"
                      type="text"
                      value={bulkLabel}
                      onChange={(e) => setBulkLabel(e.target.value)}
                      placeholder="নিজে লিখে দিন..."
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="bulk-status" className="block text-sm font-medium text-[#0F172A]">
                      ডিফল্ট অবস্থা
                    </label>
                    <select
                      id="bulk-status"
                      value={bulkStatus}
                      onChange={(e) => setBulkStatus(e.target.value as VerificationStatus)}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
                    >
                      <option value="new">নতুন যুক্ত</option>
                      <option value="tested">পরীক্ষিত সাইট</option>
                      <option value="verified">পেমেন্ট প্রমাণিত</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="bulk-textarea" className="block text-sm font-medium text-[#0F172A]">
                    সাইটের তালিকা
                  </label>
                  <textarea
                    id="bulk-textarea"
                    rows={7}
                    value={bulkLines}
                    onChange={(e) => setBulkLines(e.target.value)}
                    placeholder={`উদাহরণ সাইট | https://example.com | $50 – $200 / মাস | সংক্ষিপ্ত কাজের বিবরণ`}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
                  />
                </div>

                {bulkError && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {bulkError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setBulkLines('')}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] cursor-pointer"
                  >
                    পরিষ্কার করুন
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#047857] px-5 py-2 text-sm font-medium text-white hover:bg-[#065F46] cursor-pointer"
                  >
                    সবগুলো যোগ করুন
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SETTINGS & BACKUP TAB */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A]">
                  সাইট সেটিংস ও ব্যাকআপ
                </h1>
                <p className="mt-1 text-sm text-[#475569]">
                  মূল পাতার শিরোনাম, ডিফল্ট শেয়ারকারীর নাম ও লোকাল পিন লক পরিবর্তন করুন।
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
                <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                  মূল পাতার লেখা ও পরিচয়
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="set-eyebrow" className="block text-sm font-medium text-[#0F172A]">
                      ছোট শীর্ষ শিরোনাম
                    </label>
                    <input
                      id="set-eyebrow"
                      type="text"
                      value={draftEyebrow}
                      onChange={(e) => setDraftEyebrow(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-shared-by" className="block text-sm font-medium text-[#0F172A]">
                      ডিফল্ট শেয়ারকারীর নাম
                    </label>
                    <input
                      id="set-shared-by"
                      type="text"
                      value={draftSharedBy}
                      onChange={(e) => setDraftSharedBy(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="set-title" className="block text-sm font-medium text-[#0F172A]">
                    প্রধান শিরোনাম
                  </label>
                  <input
                    id="set-title"
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label htmlFor="set-subtitle" className="block text-sm font-medium text-[#0F172A]">
                    উপ-শিরোনাম বিবরণ
                  </label>
                  <textarea
                    id="set-subtitle"
                    rows={3}
                    value={draftSubtitle}
                    onChange={(e) => setDraftSubtitle(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F172A]"
                  />
                </div>

                <div className="border-t border-[#E2E8F0] pt-5">
                  <label htmlFor="set-pin" className="block text-sm font-medium text-[#0F172A]">
                    লোকাল পিন লক (ঐচ্ছিক)
                  </label>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    একই ব্রাউজারে অন্য কেউ যাতে সহজে ধন্যবাদ প্যানেলে ঢুকে পরিবর্তন না করে সেজন্য একটি পিন সেট করতে পারেন। ফাঁকা রাখলে লক বন্ধ থাকবে।
                  </p>
                  <input
                    id="set-pin"
                    type="text"
                    inputMode="numeric"
                    value={draftPin}
                    onChange={(e) => setDraftPin(e.target.value)}
                    placeholder="যেমন: 1234 (ফাঁকা = লক নেই)"
                    className="mt-2 w-full max-w-[260px] rounded-lg border border-[#CBD5E1] px-3.5 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#047857] px-5 py-2 text-sm font-medium text-white hover:bg-[#065F46] cursor-pointer"
                  >
                    সেটিংস সংরক্ষণ করুন
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                  ডেটা ব্যাকআপ ও রিস্টোর
                </h2>

                {importError && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {importError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => exportSitesToJson(sites)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-[#047857] cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>JSON ব্যাকআপ ডাউনলোড ({sites.length})</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => handleImportFile(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <Upload className="h-4 w-4" />
                    <span>JSON ফাইল ইমপোর্ট</span>
                  </button>
                </div>

                <div className="border-t border-[#F1F5F9] pt-4">
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>সব সাইট মুছে খালি করুন</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-medium text-[#991B1B]">
                        নিশ্চিতভাবে সব পরিবর্তন মুছে ফেলবেন?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetDefaults();
                          setConfirmReset(false);
                        }}
                        className="rounded-md bg-[#DC2626] px-3 py-1 text-xs font-medium text-white cursor-pointer"
                      >
                        হ্যাঁ, রিসেট করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-md border border-[#CBD5E1] px-2.5 py-1 text-xs text-[#334155] cursor-pointer"
                      >
                        না
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
