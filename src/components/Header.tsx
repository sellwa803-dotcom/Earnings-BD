interface HeaderProps {
  onSelectSavedView: () => void;
  onSelectAllView: () => void;
  onOpenAdmin: () => void;
  activeNav: 'directory' | 'saved';
}

export function Header({
  onSelectSavedView,
  onSelectAllView,
  onOpenAdmin,
  activeNav,
}: HeaderProps) {
  const handleScrollTo = (action: () => void, targetId?: string) => {
    action();
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0]/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleScrollTo(onSelectAllView);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 rounded"
        >
          আয়পথ
        </a>

        <nav aria-label="প্রধান নেভিগেশন" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
          <a
            href="#directory"
            onClick={(e) => {
              e.preventDefault();
              handleScrollTo(onSelectAllView, 'directory');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#0F172A] ${
              activeNav === 'directory'
                ? 'text-[#0F172A] underline decoration-[#047857] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            সকল সাইট
          </a>
          <button
            type="button"
            onClick={() => handleScrollTo(onSelectSavedView, 'directory')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#0F172A] cursor-pointer ${
              activeNav === 'saved'
                ? 'text-[#0F172A] underline decoration-[#047857] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            সংরক্ষিত
          </button>
          <a
            href="#guide"
            onClick={(e) => {
              e.preventDefault();
              handleScrollTo(() => {}, 'guide');
            }}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#0F172A] hover:underline underline-offset-8 decoration-[#CBD5E1]"
          >
            নিরাপত্তা গাইড
          </a>
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdmin();
            }}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#047857] hover:underline underline-offset-8 decoration-[#047857]/40"
          >
            ধন্যবাদ
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleScrollTo(onSelectAllView, 'directory')}
            className="inline-flex items-center justify-center rounded-lg bg-[#047857] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-[#065F46] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 min-h-[38px] sm:min-h-[40px]"
          >
            সব সাইট দেখুন
          </button>
        </div>
      </div>
    </header>
  );
}
