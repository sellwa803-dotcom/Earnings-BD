import type { EarningSite, SiteSettings } from '../types/site';
import {
  DEFAULT_SITE_SETTINGS,
  INVESTMENT_LABELS,
  STATUS_LABELS,
} from '../types/site';
import { SEED_SITES } from '../data/seedSites';

const SITES_KEY = 'aypath_sites_v2';
const SAVED_KEY = 'aypath_saved_v2';
const VOTED_KEY = 'aypath_voted_v2';
const SETTINGS_KEY = 'aypath_settings_v1';

export function loadSettings(): SiteSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SITE_SETTINGS;
    return {
      heroEyebrow:
        typeof parsed.heroEyebrow === 'string' &&
        parsed.heroEyebrow.trim() &&
        parsed.heroEyebrow !== 'বাংলা ইনকাম সাইট শেয়ারিং হাব' &&
        parsed.heroEyebrow !== 'বাংলা ইনকাম সাইট শেয়ারিং ও ডিরেক্টরি'
          ? parsed.heroEyebrow
          : DEFAULT_SITE_SETTINGS.heroEyebrow,
      heroTitle:
        typeof parsed.heroTitle === 'string' && parsed.heroTitle.trim()
          ? parsed.heroTitle
          : DEFAULT_SITE_SETTINGS.heroTitle,
      heroSubtitle:
        typeof parsed.heroSubtitle === 'string' &&
        parsed.heroSubtitle.trim() &&
        parsed.heroSubtitle !==
          'যাচাই করা অনলাইন ইনকাম সাইটগুলোর পেমেন্ট মাধ্যম, ছবিসহ কাজের নির্দেশনা এবং রেফারেল লিংক একসাথে এখানে সাজানো থাকে।' &&
        !parsed.heroSubtitle.includes('ফ্রিল্যান্সিং') &&
        !parsed.heroSubtitle.includes('মাইক্রোটাস্ক') &&
        !parsed.heroSubtitle.includes('কন্টেন্ট') &&
        !parsed.heroSubtitle.includes('অ্যাফিলিয়েট') &&
        !parsed.heroSubtitle.includes('ফটোগ্রাফি')
          ? parsed.heroSubtitle
          : DEFAULT_SITE_SETTINGS.heroSubtitle,
      defaultSharedBy:
        typeof parsed.defaultSharedBy === 'string' && parsed.defaultSharedBy.trim()
          ? parsed.defaultSharedBy
          : DEFAULT_SITE_SETTINGS.defaultSharedBy,
      adminPin: typeof parsed.adminPin === 'string' ? parsed.adminPin : '',
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function saveSettings(settings: SiteSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSites(): EarningSite[] {
  try {
    localStorage.removeItem('aypath_sites_v1');
    localStorage.removeItem('aypath_saved_v1');
    localStorage.removeItem('aypath_voted_v1');
    const raw = localStorage.getItem(SITES_KEY);
    if (!raw) {
      localStorage.setItem(SITES_KEY, JSON.stringify(SEED_SITES));
      return SEED_SITES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SEED_SITES;
    }
    return parsed as EarningSite[];
  } catch {
    return SEED_SITES;
  }
}

export function saveSites(sites: EarningSite[]): boolean {
  try {
    localStorage.setItem(SITES_KEY, JSON.stringify(sites));
    return true;
  } catch {
    return false;
  }
}

export function loadStringSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function saveStringSet(key: string, set: Set<string>): void {
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedIds(): Set<string> {
  return loadStringSet(SAVED_KEY);
}

export function saveSavedIds(ids: Set<string>): void {
  saveStringSet(SAVED_KEY, ids);
}

export function loadVotedIds(): Set<string> {
  return loadStringSet(VOTED_KEY);
}

export function saveVotedIds(ids: Set<string>): void {
  saveStringSet(VOTED_KEY, ids);
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isValidHttpUrl(raw: string): boolean {
  const normalized = normalizeUrl(raw);
  try {
    const parsed = new URL(normalized);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function formatDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function buildSharePostText(site: EarningSite): string {
  const targetUrl = site.referralUrl?.trim() ? site.referralUrl.trim() : site.url;
  const heading = site.category?.trim() ? `${site.name} — ${site.category.trim()}` : site.name;
  const lines = [
    heading,
    ``,
    `${site.description}`,
    ``,
    `সম্ভাব্য আয়: ${site.earningRange}`,
    `সর্বনিম্ন উইথড্র: ${site.minPayoutLabel}`,
    `পেমেন্ট মাধ্যম: ${site.paymentMethods.join(', ')}`,
    `শুরু করার ধরন: ${INVESTMENT_LABELS[site.investment]} (${STATUS_LABELS[site.status]})`,
  ];

  if (site.tips.trim()) {
    lines.push(`পরামর্শ: ${site.tips.trim()}`);
  }
  if (site.referralCode?.trim()) {
    lines.push(`রেফারেল কোড: ${site.referralCode.trim()}`);
  }
  lines.push(`লিংক: ${targetUrl}`);
  lines.push(``);
  lines.push(`— আয়পথ ডিরেক্টরি থেকে শেয়ার করা হয়েছে`);
  return lines.join('\n');
}

export function exportSitesToJson(sites: EarningSite[]): void {
  const blob = new Blob([JSON.stringify(sites, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `aypath-sites-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedSites(jsonText: string): EarningSite[] | null {
  try {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter((item): item is EarningSite => {
      return (
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.url === 'string' &&
        typeof item.description === 'string' &&
        Array.isArray(item.paymentMethods)
      );
    });
    return valid.length > 0 ? valid : null;
  } catch {
    return null;
  }
}

export function formatBengaliDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function compressImageFile(file: File, maxDimension = 960, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('শুধু ছবির ফাইল (JPG, PNG, WebP) নির্বাচন করুন।'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ছবিটি পড়া সম্ভব হয়নি।'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('ছবিটি পড়া সম্ভব হয়নি।'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('ছবিটি লোড করা যায়নি।'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
