// Single source of truth for business details, prices and shipping.

export const SITE = {
  name: 'FurU',
  foundingYear: 2026,
  whatsappNumber: '201132383587',
  social: {
    instagram: 'https://www.instagram.com/furu_pet',
    facebook: '...', // keep your existing Facebook URL here
    tiktok: 'https://www.tiktok.com/@furu4929',
  },
  },
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const CURRENCY = 'EGP';

export type ProductId = 'tshirt' | 'hoodie';

export const PRICES: Record<ProductId, number> = {
  tshirt: 600,
  hoodie: 1000,
};

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export type Size = (typeof SIZES)[number];

export const SIZE_CHART: Record<ProductId, { size: Size; chest: string; length: string }[]> = {
  tshirt: [
    { size: 'S', chest: '54 cm', length: '72.5 cm' },
    { size: 'M', chest: '57 cm', length: '73.5 cm' },
    { size: 'L', chest: '60 cm', length: '74.6 cm' },
    { size: 'XL', chest: '63 cm', length: '76.5 cm' },
  ],
  hoodie: [
    { size: 'S', chest: '59 cm', length: '67.5 cm' },
    { size: 'M', chest: '61 cm', length: '69.5 cm' },
    { size: 'L', chest: '63.5 cm', length: '71.5 cm' },
    { size: 'XL', chest: '66 cm', length: '73.5 cm' },
    { size: 'XXL', chest: '68.5 cm', length: '75.5 cm' },
  ],
};

// 100 EGP for Cairo & Alexandria, 120 EGP for every other governorate.
export const GOVERNORATES = [
  { id: 'cairo', ar: 'القاهرة', en: 'Cairo', shipping: 100 },
  { id: 'alexandria', ar: 'الإسكندرية', en: 'Alexandria', shipping: 100 },
  { id: 'giza', ar: 'الجيزة', en: 'Giza', shipping: 120 },
  { id: 'qalyubia', ar: 'القليوبية', en: 'Qalyubia', shipping: 120 },
  { id: 'dakahlia', ar: 'الدقهلية', en: 'Dakahlia', shipping: 120 },
  { id: 'sharqia', ar: 'الشرقية', en: 'Sharqia', shipping: 120 },
  { id: 'gharbia', ar: 'الغربية', en: 'Gharbia', shipping: 120 },
  { id: 'monufia', ar: 'المنوفية', en: 'Monufia', shipping: 120 },
  { id: 'beheira', ar: 'البحيرة', en: 'Beheira', shipping: 120 },
  { id: 'kafr-el-sheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh', shipping: 120 },
  { id: 'damietta', ar: 'دمياط', en: 'Damietta', shipping: 120 },
  { id: 'port-said', ar: 'بورسعيد', en: 'Port Said', shipping: 120 },
  { id: 'ismailia', ar: 'الإسماعيلية', en: 'Ismailia', shipping: 120 },
  { id: 'suez', ar: 'السويس', en: 'Suez', shipping: 120 },
  { id: 'fayoum', ar: 'الفيوم', en: 'Fayoum', shipping: 120 },
  { id: 'beni-suef', ar: 'بني سويف', en: 'Beni Suef', shipping: 120 },
  { id: 'minya', ar: 'المنيا', en: 'Minya', shipping: 120 },
  { id: 'asyut', ar: 'أسيوط', en: 'Asyut', shipping: 120 },
  { id: 'sohag', ar: 'سوهاج', en: 'Sohag', shipping: 120 },
  { id: 'qena', ar: 'قنا', en: 'Qena', shipping: 120 },
  { id: 'luxor', ar: 'الأقصر', en: 'Luxor', shipping: 120 },
  { id: 'aswan', ar: 'أسوان', en: 'Aswan', shipping: 120 },
  { id: 'red-sea', ar: 'البحر الأحمر', en: 'Red Sea', shipping: 120 },
  { id: 'matrouh', ar: 'مطروح', en: 'Matrouh', shipping: 120 },
  { id: 'north-sinai', ar: 'شمال سيناء', en: 'North Sinai', shipping: 120 },
  { id: 'south-sinai', ar: 'جنوب سيناء', en: 'South Sinai', shipping: 120 },
  { id: 'new-valley', ar: 'الوادي الجديد', en: 'New Valley', shipping: 120 },
] as const;
