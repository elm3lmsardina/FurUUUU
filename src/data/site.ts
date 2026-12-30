// Single source of truth for business details, prices and shipping.

export const SITE = {
  name: 'FurU',
  foundingYear: 2026,
  whatsappNumber: '201132383587',
  social: {
    instagram: 'https://www.instagram.com/furu_pet',
    facebook: '...',
    tiktok: 'https://www.tiktok.com/@furu4929',
  },
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const CURRENCY = 'EGP';

export type ProductId = 'tshirt' | 'hoodie';

export const PRICES: Record<ProductId, number> = {
  tshirt: 990,
  hoodie: 1350,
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

// Free delivery (0 EGP) across all governorates.
export const GOVERNORATES = [
  { id: 'cairo', ar: 'القاهرة', en: 'Cairo', shipping: 0 },
  { id: 'alexandria', ar: 'الإسكندرية', en: 'Alexandria', shipping: 0 },
  { id: 'giza', ar: 'الجيزة', en: 'Giza', shipping: 0 },
  { id: 'qalyubia', ar: 'القليوبية', en: 'Qalyubia', shipping: 0 },
  { id: 'dakahlia', ar: 'الدقهلية', en: 'Dakahlia', shipping: 0 },
  { id: 'sharqia', ar: 'الشرقية', en: 'Sharqia', shipping: 0 },
  { id: 'gharbia', ar: 'الغربية', en: 'Gharbia', shipping: 0 },
  { id: 'monufia', ar: 'المنوفية', en: 'Monufia', shipping: 0 },
  { id: 'beheira', ar: 'البحيرة', en: 'Beheira', shipping: 0 },
  { id: 'kafr-el-sheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh', shipping: 0 },
  { id: 'damietta', ar: 'دمياط', en: 'Damietta', shipping: 0 },
  { id: 'port-said', ar: 'بورسعيد', en: 'Port Said', shipping: 0 },
  { id: 'ismailia', ar: 'الإسماعيلية', en: 'Ismailia', shipping: 0 },
  { id: 'suez', ar: 'السويس', en: 'Suez', shipping: 0 },
  { id: 'fayoum', ar: 'الفيوم', en: 'Fayoum', shipping: 0 },
  { id: 'beni-suef', ar: 'بني سويف', en: 'Beni Suef', shipping: 0 },
  { id: 'minya', ar: 'المنيا', en: 'Minya', shipping: 0 },
  { id: 'asyut', ar: 'أسيوط', en: 'Asyut', shipping: 0 },
  { id: 'sohag', ar: 'سوهاج', en: 'Sohag', shipping: 0 },
  { id: 'qena', ar: 'قنا', en: 'Qena', shipping: 0 },
  { id: 'luxor', ar: 'الأقصر', en: 'Luxor', shipping: 0 },
  { id: 'aswan', ar: 'أسوان', en: 'Aswan', shipping: 0 },
  { id: 'red-sea', ar: 'البحر الأحمر', en: 'Red Sea', shipping: 0 },
  { id: 'matrouh', ar: 'مطروح', en: 'Matrouh', shipping: 0 },
  { id: 'north-sinai', ar: 'شمال سيناء', en: 'North Sinai', shipping: 0 },
  { id: 'south-sinai', ar: 'جنوب سيناء', en: 'South Sinai', shipping: 0 },
  { id: 'new-valley', ar: 'الوادي الجديد', en: 'New Valley', shipping: 0 },
] as const;
