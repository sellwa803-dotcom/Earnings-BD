export type CategoryId = string;

export type PaymentMethod =
  | 'bKash / Nagad'
  | 'Payoneer'
  | 'PayPal'
  | 'ব্যাংক ট্রান্সফার'
  | 'Gift Card'
  | 'Crypto';

export type VerificationStatus = 'verified' | 'tested' | 'new';

export type InvestmentType = 'free' | 'low';

export interface TaskImage {
  id: string;
  url: string;
  caption: string;
}

export interface EarningSite {
  id: string;
  name: string;
  url: string;
  referralUrl?: string;
  referralCode?: string;
  category?: string;
  earningRange: string;
  minPayoutUsd: number;
  minPayoutLabel: string;
  paymentMethods: PaymentMethod[];
  investment: InvestmentType;
  status: VerificationStatus;
  description: string;
  tips: string;
  sharedBy: string;
  helpfulCount: number;
  createdAt: string;
  featuredImage?: string;
  taskImages?: TaskImage[];
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  'bKash / Nagad',
  'Payoneer',
  'PayPal',
  'ব্যাংক ট্রান্সফার',
  'Gift Card',
  'Crypto',
];

export const STATUS_LABELS: Record<VerificationStatus, string> = {
  verified: 'পেমেন্ট প্রমাণিত',
  tested: 'পরীক্ষিত সাইট',
  new: 'নতুন যুক্ত',
};

export const INVESTMENT_LABELS: Record<InvestmentType, string> = {
  free: 'বিনামূল্যে শুরু',
  low: 'স্বল্প বিনিয়োগ',
};

export interface SiteSettings {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  defaultSharedBy: string;
  adminPin: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroEyebrow: 'এটাতে শুধু WhatsApp নাম্বার দিয়ে ইনকাম করার সাইট শেয়ার করা হয়',
  heroTitle: 'বিশ্বস্ত ইনকাম সাইটগুলো এক জায়গায় দেখুন ও ব্যবহার করুন',
  heroSubtitle:
    'শুধু WhatsApp নাম্বার ব্যবহার করে কাজ ও আয় করার যাচাইকৃত সাইটগুলো পেমেন্ট মাধ্যম, ছবিসহ কাজের নির্দেশনা এবং রেফারেল লিংকসহ এখানে সাজানো থাকে।',
  defaultSharedBy: 'এডমিন',
  adminPin: '',
};
