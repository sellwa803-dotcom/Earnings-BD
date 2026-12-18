import { useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2 } from 'lucide-react';
import type { TaskImage } from '../types/site';
import { compressImageFile, isValidHttpUrl, normalizeUrl } from '../utils/storage';
import { ResilientImage } from './ResilientImage';

interface TaskImageManagerProps {
  images: TaskImage[];
  onChange: (next: TaskImage[]) => void;
  maxImages?: number;
}

export function TaskImageManager({
  images,
  onChange,
  maxImages = 6,
}: TaskImageManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlRow, setShowUrlRow] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg('');

    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      setErrorMsg(`সর্বোচ্চ ${maxImages}টি কাজের ছবি যুক্ত করা যাবে।`);
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    setIsProcessing(true);
    try {
      const added: TaskImage[] = [];
      for (const file of files) {
        const compressedUrl = await compressImageFile(file);
        added.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          url: compressedUrl,
          caption: '',
        });
      }
      onChange([...images, ...added]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ছবি যুক্ত করা সম্ভব হয়নি।');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddByUrl = () => {
    setErrorMsg('');
    if (images.length >= maxImages) {
      setErrorMsg(`সর্বোচ্চ ${maxImages}টি কাজের ছবি যুক্ত করা যাবে।`);
      return;
    }
    if (!isValidHttpUrl(urlInput)) {
      setErrorMsg('সঠিক ছবির লিংক দিন (যেমন: https://example.com/task.jpg)।');
      return;
    }
    onChange([
      ...images,
      {
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: normalizeUrl(urlInput),
        caption: '',
      },
    ]);
    setUrlInput('');
    setShowUrlRow(false);
  };

  const handleCaptionChange = (id: string, caption: string) => {
    onChange(images.map((item) => (item.id === id ? { ...item, caption } : item)));
  };

  const handleRemove = (id: string) => {
    onChange(images.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-sm font-medium text-[#0F172A]">
            কাজের নমুনা ছবি (ঐচ্ছিক)
          </span>
          <p className="text-xs text-[#64748B]">
            কী কাজ করলে টাকা পাবে তার স্ক্রিনশট বা নির্দেশনা ছবি দিন (সর্বোচ্চ {maxImages}টি, স্বয়ংক্রিয়ভাবে হালকা সাইজে সংরক্ষিত হবে)।
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => void handleFilesSelected(e.target.files)}
          />
          <button
            type="button"
            disabled={isProcessing || images.length >= maxImages}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#047857] bg-[#047857]/5 px-3 py-1.5 text-xs font-medium text-[#047857] hover:bg-[#047857] hover:text-white transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap min-h-[34px]"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>{isProcessing ? 'যুক্ত হচ্ছে...' : 'ছবি আপলোড করুন'}</span>
          </button>

          <button
            type="button"
            disabled={images.length >= maxImages}
            onClick={() => setShowUrlRow((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] disabled:opacity-50 cursor-pointer whitespace-nowrap min-h-[34px]"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>লিংক</span>
          </button>
        </div>
      </div>

      {showUrlRow && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/work-screenshot.jpg"
            className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A] focus:border-[#047857] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddByUrl}
            className="rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-medium text-white hover:bg-[#047857] cursor-pointer whitespace-nowrap"
          >
            যোগ করুন
          </button>
        </div>
      )}

      {errorMsg && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {errorMsg}
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0]/60">
                <ResilientImage
                  src={item.url}
                  alt={item.caption || `কাজের ছবি ${idx + 1}`}
                  fallbackTitle={`ছবি ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label="ছবিটি মুছুন"
                  className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0F172A]/75 text-white hover:bg-[#DC2626] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-2.5">
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => handleCaptionChange(item.id, e.target.value)}
                  placeholder={`ধাপ ${idx + 1}: কী কাজ করতে হবে লিখুন...`}
                  aria-label={`ছবি ${idx + 1}-এর বিবরণ`}
                  className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#047857] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
