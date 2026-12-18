import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Inbox,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HowItWorks } from './components/HowItWorks';
import { SiteCard } from './components/SiteCard';
import { SiteTable } from './components/SiteTable';
import { SiteModalForm } from './components/SiteModalForm';
import { SiteDetailDrawer } from './components/SiteDetailDrawer';
import { SafetyGuide } from './components/SafetyGuide';
import { AdminPanel } from './components/AdminPanel';
import { ResilientImage } from './components/ResilientImage';
import { HERO_IMAGE_PATH, SEED_SITES } from './data/seedSites';
import type {
  EarningSite,
  PaymentMethod,
  SiteSettings,
  VerificationStatus,
} from './types/site';
import { DEFAULT_SITE_SETTINGS, PAYMENT_METHODS } from './types/site';
import {
  loadSavedIds,
  loadSettings,
  loadSites,
  loadVotedIds,
  saveSavedIds,
  saveSettings,
  saveSites,
  saveVotedIds,
} from './utils/storage';

type SortOption = 'newest' | 'helpful' | 'min_payout';
type ViewMode = 'grid' | 'table';
type ActiveScope = 'all' | 'saved';

export default function App() {
  const [sites, setSites] = useState<EarningSite[]>(() => loadSites());
  const [savedIds, setSavedIds] = useState<Set<string>>(() => loadSavedIds());
  const [votedIds, setVotedIds] = useState<Set<string>>(() => loadVotedIds());
  const [settings, setSettings] = useState<SiteSettings>(() => loadSettings());

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [scope, setScope] = useState<ActiveScope>('all');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | 'all'>('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<EarningSite | null>(null);
  const [focusImages, setFocusImages] = useState(false);
  const [activeDetailId, setActiveDetailId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => {
      setIsAdminRoute(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const ok = saveSites(sites);
    if (!ok) {
      setToast('ব্রাউজার স্টোরেজ পূর্ণ—দয়া করে বড় ছবি কমিয়ে আবার চেষ্টা করুন');
    }
  }, [sites]);

  useEffect(() => {
    saveSavedIds(savedIds);
  }, [savedIds]);

  useEffect(() => {
    saveVotedIds(votedIds);
  }, [votedIds]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => {
    setToast(message);
  };

  const activeDetailSite = useMemo(
    () => sites.find((s) => s.id === activeDetailId) || null,
    [sites, activeDetailId]
  );

  const stats = useMemo(() => {
    const verifiedCount = sites.filter((s) => s.status === 'verified').length;
    const freeCount = sites.filter((s) => s.investment === 'free').length;
    return {
      total: sites.length,
      verified: verifiedCount,
      free: freeCount,
      saved: savedIds.size,
    };
  }, [sites, savedIds]);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = sites.filter((site) => {
      if (scope === 'saved' && !savedIds.has(site.id)) return false;
      if (selectedPayment !== 'all' && !site.paymentMethods.includes(selectedPayment)) return false;
      if (freeOnly && site.investment !== 'free') return false;
      if (q) {
        const hay = `${site.name} ${site.description} ${site.tips} ${site.url} ${site.category || ''} ${site.paymentMethods.join(' ')} ${site.sharedBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'helpful') {
        return b.helpfulCount - a.helpfulCount;
      }
      if (sortBy === 'min_payout') {
        return a.minPayoutUsd - b.minPayoutUsd;
      }
      return b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
    });
  }, [sites, scope, savedIds, selectedPayment, freeOnly, searchQuery, sortBy]);

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast('সংরক্ষিত তালিকা থেকে সরানো হয়েছে');
      } else {
        next.add(id);
        showToast('সাইটটি সংরক্ষণ করা হয়েছে');
      }
      return next;
    });
  };

  const handleToggleVote = (id: string) => {
    const alreadyVoted = votedIds.has(id);
    setVotedIds((prev) => {
      const next = new Set(prev);
      if (alreadyVoted) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

    setSites((prev) =>
      prev.map((site) =>
        site.id === id
          ? { ...site, helpfulCount: Math.max(0, site.helpfulCount + (alreadyVoted ? -1 : 1)) }
          : site
      )
    );
  };

  const handleCopyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
    } catch {
      const input = document.createElement('textarea');
      input.value = text;
      input.setAttribute('readonly', '');
      input.style.position = 'absolute';
      input.style.left = '-9999px';
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
        showToast(message);
      } catch {
        showToast('কপি করা সম্ভব হয়নি');
      }
      document.body.removeChild(input);
    }
  };

  const handleCopySiteLink = (site: EarningSite) => {
    const link = site.referralUrl?.trim() ? site.referralUrl.trim() : site.url;
    void handleCopyText(link, `${site.name}-এর লিংক কপি হয়েছে`);
  };

  const handleOpenAddModal = () => {
    setEditingSite(null);
    setFocusImages(false);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (site: EarningSite, shouldFocusImages = false) => {
    setActiveDetailId(null);
    setEditingSite(site);
    setFocusImages(shouldFocusImages);
    setIsFormOpen(true);
  };

  const handleSaveSite = (savedSite: EarningSite) => {
    setSites((prev) => {
      const exists = prev.some((s) => s.id === savedSite.id);
      if (exists) {
        showToast(`${savedSite.name}-এর তথ্য আপডেট হয়েছে`);
        return prev.map((s) => (s.id === savedSite.id ? savedSite : s));
      }
      showToast(`${savedSite.name} ডিরেক্টরিতে যুক্ত হয়েছে`);
      return [savedSite, ...prev];
    });
  };

  const handleOpenAdmin = () => {
    window.location.hash = 'admin';
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExitAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.pushState('', document.title, window.location.pathname + window.location.search);
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUpdateStatus = (ids: string[], status: VerificationStatus) => {
    const idSet = new Set(ids);
    setSites((prev) => prev.map((site) => (idSet.has(site.id) ? { ...site, status } : site)));
    showToast(`${ids.length}টি সাইটের অবস্থা আপডেট হয়েছে`);
  };

  const handleDeleteManySites = (ids: string[]) => {
    const idSet = new Set(ids);
    setSites((prev) => prev.filter((s) => !idSet.has(s.id)));
    setSavedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    showToast(`${ids.length}টি সাইট মুছে ফেলা হয়েছে`);
  };

  const handleDuplicateSite = (site: EarningSite) => {
    const copy: EarningSite = {
      ...site,
      id: `site-${Date.now()}`,
      name: `${site.name} (কপি)`,
      helpfulCount: 1,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setSites((prev) => [copy, ...prev]);
    showToast(`${site.name}-এর কপি তৈরি হয়েছে`);
  };

  const handleBulkAddSites = (newSites: EarningSite[]) => {
    setSites((prev) => [...newSites, ...prev]);
    showToast(`${newSites.length}টি নতুন সাইট যোগ হয়েছে`);
  };

  const handleUpdateSettings = (next: SiteSettings) => {
    setSettings(next);
    if (!next.adminPin) {
      setAdminUnlocked(true);
    }
    showToast('সাইট সেটিংস সংরক্ষিত হয়েছে');
  };

  const handleResetAllDefaults = () => {
    setSites(SEED_SITES);
    setSavedIds(new Set());
    setVotedIds(new Set());
    setSettings(DEFAULT_SITE_SETTINGS);
    showToast('সব সাইট মুছে তালিকা খালি করা হয়েছে');
  };

  const handleResetFilters = () => {
    setScope('all');
    setSelectedPayment('all');
    setFreeOnly(false);
    setSearchQuery('');
    setSortBy('newest');
  };

  const hasActiveFilters =
    scope !== 'all' ||
    selectedPayment !== 'all' ||
    freeOnly ||
    searchQuery.trim().length > 0;

  if (isAdminRoute) {
    return (
      <>
        <AdminPanel
          sites={sites}
          settings={settings}
          isUnlocked={adminUnlocked}
          onUnlock={() => setAdminUnlocked(true)}
          onExitAdmin={handleExitAdmin}
          onOpenAddModal={handleOpenAddModal}
          onOpenEditModal={handleOpenEditModal}
          onUpdateStatus={handleUpdateStatus}
          onDeleteSites={handleDeleteManySites}
          onDuplicateSite={handleDuplicateSite}
          onBulkAddSites={handleBulkAddSites}
          onImportSites={(imported) => {
            setSites(imported);
            showToast(`${imported.length}টি সাইট সফলভাবে ইমপোর্ট হয়েছে`);
          }}
          onResetDefaults={handleResetAllDefaults}
          onUpdateSettings={handleUpdateSettings}
          onCopyText={handleCopyText}
        />

        {(!settings.adminPin || adminUnlocked) && (
          <SiteModalForm
            isOpen={isFormOpen}
            editingSite={editingSite}
            defaultSharedBy={settings.defaultSharedBy}
            focusImages={focusImages}
            onClose={() => {
              setIsFormOpen(false);
              setEditingSite(null);
              setFocusImages(false);
            }}
            onSave={handleSaveSite}
          />
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#0F172A]">
      <Header
        onSelectSavedView={() => setScope('saved')}
        onSelectAllView={() => setScope('all')}
        onOpenAdmin={handleOpenAdmin}
        activeNav={scope === 'saved' ? 'saved' : 'directory'}
      />

      <main className="flex-1">
        {/* Top Notice Bar */}
        <div className="border-b border-[#047857]/20 bg-[#ECFDF5]">
          <div className="mx-auto max-w-[1200px] px-4 py-2.5 text-center sm:px-6">
            <p className="text-xs sm:text-sm font-semibold text-[#065F46]">
              {settings.heroEyebrow}
            </p>
          </div>
        </div>

        {/* Hero Split */}
        <section className="hero-grid-surface border-b border-[#E2E8F0] bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-20">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <h1 className="font-display text-[clamp(2.15rem,4vw,3.5rem)] font-bold leading-[1.15] tracking-tight text-[#0F172A] text-balance">
                  {settings.heroTitle}
                </h1>
                <p className="mt-4 max-w-xl text-[16px] leading-[1.75] text-[#475569]">
                  {settings.heroSubtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#directory"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#047857] px-6 py-3 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(4,120,87,0.6)] transition-all hover:bg-[#065F46] hover:-translate-y-0.5 whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <span>সব সাইট দেখুন</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#guide"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <span>নিরাপত্তা গাইড</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#E2E8F0]/40 shadow-[0_24px_48px_-28px_rgba(15,23,42,0.28)] aspect-[16/10] lg:aspect-auto lg:min-h-[360px]">
                  <ResilientImage
                    src={HERO_IMAGE_PATH}
                    alt="আলো-বাতাসযুক্ত শান্ত ওয়ার্কস্পেসে ল্যাপটপে অনলাইন কাজ করার দৃশ্য"
                    fallbackTitle="আয়পথ ওয়ার্কস্পেস"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 4-column summary KPI strip directly below hero split */}
            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-[#E2E8F0] pt-8 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-[#64748B]">মোট শেয়ারকৃত সাইট</dt>
                <dd className="mt-1.5 font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                  {stats.total}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">পেমেন্ট প্রমাণিত</dt>
                <dd className="mt-1.5 font-display text-3xl font-bold text-[#047857] tabular-nums">
                  {stats.verified}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">বিনামূল্যে শুরু</dt>
                <dd className="mt-1.5 font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                  {stats.free}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">আপনার সংরক্ষিত</dt>
                <dd className="mt-1.5 font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                  {stats.saved}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <HowItWorks />

        {/* Main Directory Workspace */}
        <section id="directory" className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  {scope === 'saved' ? 'সংরক্ষিত ইনকাম সাইটসমূহ' : 'সকল ইনকাম সাইটের তালিকা'}
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  মোট <span className="font-medium text-[#0F172A] tabular-nums">{filteredSites.length}</span>টি ফলাফল দেখানো হচ্ছে
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setScope('all')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      scope === 'all'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    সবগুলো ({sites.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('saved')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      scope === 'saved'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    সংরক্ষিত ({savedIds.size})
                  </button>
                </div>
              </div>
            </div>

            {/* Search & Utility Toolbar */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="সাইটের নাম, কাজ বা পেমেন্ট মাধ্যম খুঁজুন..."
                  aria-label="সাইট খুঁজুন"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-9 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="সার্চ মুছুন"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="পেমেন্ট মাধ্যম ফিল্টার"
                  value={selectedPayment}
                  onChange={(e) => setSelectedPayment(e.target.value as PaymentMethod | 'all')}
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#334155] focus:border-[#047857] focus:outline-none min-h-[38px]"
                >
                  <option value="all">সব পেমেন্ট মাধ্যম</option>
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setFreeOnly((prev) => !prev)}
                  aria-pressed={freeOnly}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                    freeOnly
                      ? 'border-[#047857] bg-[#047857] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  বিনামূল্যে শুরু
                </button>

                <select
                  aria-label="সাজানোর ক্রম"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#334155] focus:border-[#047857] focus:outline-none min-h-[38px]"
                >
                  <option value="newest">নতুন যোগ করা</option>
                  <option value="helpful">সবচেয়ে পছন্দের</option>
                  <option value="min_payout">সর্বনিম্ন উইথড্র</option>
                </select>

                <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="কার্ড ভিউ"
                    aria-pressed={viewMode === 'grid'}
                    className={`rounded-md p-2 transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    aria-label="তালিকা ভিউ"
                    aria-pressed={viewMode === 'table'}
                    className={`rounded-md p-2 transition-colors cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-medium text-[#047857] hover:underline cursor-pointer whitespace-nowrap px-1"
                  >
                    ফিল্টার রিসেট
                  </button>
                )}
              </div>
            </div>

            {/* Listing Output */}
            <div className="pt-2">
              {filteredSites.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#047857]/8 text-[#047857]">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A]">
                    {scope === 'saved'
                      ? 'এখনো কোনো সাইট সংরক্ষণ করা হয়নি'
                      : sites.length === 0
                        ? 'এখনো কোনো ইনকাম সাইট যোগ করা হয়নি'
                        : 'এই ফিল্টারে কোনো সাইট পাওয়া যায়নি'}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
                    {scope === 'saved'
                      ? 'পছন্দের যেকোনো সাইটের বুকমার্ক আইকনে ক্লিক করে এখানে সংরক্ষণ করে রাখতে পারেন।'
                      : sites.length === 0
                        ? 'এডমিন নতুন ইনকাম সাইট যুক্ত করলে সেগুলো এখানে ছবিসহ কাজের নির্দেশনাসহ দেখা যাবে।'
                        : 'অন্য কোনো শব্দ দিয়ে খুঁজে দেখুন অথবা ফিল্টার রিসেট করুন।'}
                  </p>
                  {hasActiveFilters && (
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer min-h-[42px]"
                      >
                        সব সাইট দেখুন
                      </button>
                    </div>
                  )}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {filteredSites.map((site) => (
                    <SiteCard
                      key={site.id}
                      site={site}
                      isSaved={savedIds.has(site.id)}
                      isVoted={votedIds.has(site.id)}
                      onToggleSave={handleToggleSave}
                      onToggleVote={handleToggleVote}
                      onCopyLink={handleCopySiteLink}
                      onOpenDetail={(selected) => setActiveDetailId(selected.id)}
                    />
                  ))}
                </div>
              ) : (
                <SiteTable
                  sites={filteredSites}
                  savedIds={savedIds}
                  votedIds={votedIds}
                  onToggleSave={handleToggleSave}
                  onToggleVote={handleToggleVote}
                  onOpenDetail={(selected) => setActiveDetailId(selected.id)}
                />
              )}
            </div>
          </div>
        </section>

        <SafetyGuide />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#F6F7F8] pt-10 pb-24 md:pb-10">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <span className="font-display text-lg font-bold text-[#0F172A]">আয়পথ</span>
            <p className="mt-1 text-xs text-[#64748B]">
              যাচাইকৃত ও হালনাগাদকৃত ইনকাম সাইটের বাংলা ডিরেক্টরি।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#475569]">
            <a href="#directory" className="hover:text-[#0F172A]">
              সকল সাইট
            </a>
            <a href="#guide" className="hover:text-[#0F172A]">
              নিরাপত্তা গাইড
            </a>
            <button
              type="button"
              onClick={handleOpenAdmin}
              className="hover:text-[#047857] cursor-pointer"
            >
              ধন্যবাদ
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeNav={scope === 'saved' ? 'saved' : 'directory'}
        savedCount={savedIds.size}
        onSelectAll={() => {
          setScope('all');
          document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onSelectSaved={() => {
          setScope('saved');
          document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onOpenGuide={() => {
          document.getElementById('guide')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Public Read-Only Site Detail Drawer */}
      <SiteDetailDrawer
        site={activeDetailSite}
        isSaved={activeDetailSite ? savedIds.has(activeDetailSite.id) : false}
        isVoted={activeDetailSite ? votedIds.has(activeDetailSite.id) : false}
        onClose={() => setActiveDetailId(null)}
        onToggleSave={handleToggleSave}
        onToggleVote={handleToggleVote}
        onCopyText={handleCopyText}
        readOnly
      />

      {/* Non-intrusive Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
