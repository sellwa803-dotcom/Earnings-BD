import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { TaskImage } from '../types/site';
import { ResilientImage } from './ResilientImage';

interface ImageLightboxProps {
  images: TaskImage[];
  activeIndex: number | null;
  siteName: string;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function ImageLightbox({
  images,
  activeIndex,
  siteName,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex((activeIndex + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex((activeIndex - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, images.length, onClose, onChangeIndex]);

  if (activeIndex === null || !images[activeIndex]) return null;
  const current = images[activeIndex];

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0F172A]/92 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${siteName} কাজের ছবি`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex w-full max-w-4xl items-center justify-between pb-3 text-white">
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold truncate">{siteName}</p>
          <p className="text-xs text-white/70 tabular-nums">
            ছবি {activeIndex + 1} / {images.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex w-full max-w-4xl items-center justify-center">
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
            aria-label="আগের ছবি"
            className="absolute left-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0F172A]/70 text-white hover:bg-[#0F172A] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div className="max-h-[72vh] overflow-hidden rounded-xl border border-white/15 bg-black/40">
          <ResilientImage
            src={current.url}
            alt={current.caption || `${siteName} কাজের নমুনা ${activeIndex + 1}`}
            fallbackTitle={siteName}
            className="max-h-[72vh] w-auto object-contain"
          />
        </div>

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
            aria-label="পরের ছবি"
            className="absolute right-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0F172A]/70 text-white hover:bg-[#0F172A] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {current.caption.trim() && (
        <p className="mt-4 max-w-2xl text-center text-sm leading-relaxed text-white/90">
          {current.caption}
        </p>
      )}
    </div>
  );
}
