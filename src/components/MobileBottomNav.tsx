import { Bookmark, Home, ShieldCheck, SlidersHorizontal } from 'lucide-react';

interface MobileBottomNavProps {
  activeNav: 'directory' | 'saved';
  savedCount: number;
  onSelectAll: () => void;
  onSelectSaved: () => void;
  onOpenGuide: () => void;
  onOpenAdmin: () => void;
}

export function MobileBottomNav({
  activeNav,
  savedCount,
  onSelectAll,
  onSelectSaved,
  onOpenGuide,
  onOpenAdmin,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="মোবাইল নেভিগেশন"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md md:hidden pb-safe"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        <button
          type="button"
          onClick={onSelectAll}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeNav === 'directory' ? 'text-[#047857]' : 'text-[#64748B]'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>সাইট</span>
        </button>

        <button
          type="button"
          onClick={onSelectSaved}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeNav === 'saved' ? 'text-[#047857]' : 'text-[#64748B]'
          }`}
        >
          <Bookmark className="h-4 w-4" />
          <span className="tabular-nums">সংরক্ষিত{savedCount > 0 ? ` (${savedCount})` : ''}</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium text-[#64748B] transition-colors active:text-[#047857] cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>গাইড</span>
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium text-[#64748B] transition-colors active:text-[#047857] cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>ধন্যবাদ</span>
        </button>
      </div>
    </nav>
  );
}
