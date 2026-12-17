import type { ProductId } from '../data/site';

export type Lang = 'ar' | 'en';

interface Section {
  title: string;
  items: { heading: string; body: string }[];
}

export interface Dictionary {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  ogLocale: string;
  meta: { title: string; description: string };
  /** Currency shown on the page ('ج.م' or 'EGP'). Structured data keeps the ISO code. */
  currency: string;
  switchLang: string;
  announcement: string;
  /** Contains a trusted <br>; rendered with set:html. */
  heroTitle: string;
  heroSub: string;
  steps: [string, string, string];
  products: Record<ProductId, { label: string; option: string }>;
  lblProduct: string;
  lblPet: string;
  petPlaceholder: string;
  /** Card under the designs: anything beyond the three styles is arranged on WhatsApp. */
  custom: { title: string; body: string; cta: string; message: string };
  trust: { contact: string; exchange: string };
  lblDesign: string;
  zoom: string;
  artworkAlt: string;
  colorLabel: string;
  lblSwatchColors: string;
  lblSize: string;
  btnOpenChart: string;
  lblContact: string;
  namePlaceholder: string;
  phonePlaceholder: string;
  lblGov: string;
  govHint: string;
  govPlaceholder: string;
  lblAddress: string;
  /** Small tag next to the labels of required fields. */
  requiredTag: string;
  addressPlaceholder: string;
  summary: {
    title: string;
    product: string;
    pet: string;
    design: string;
    color: string;
    size: string;
    contact: string;
    gov: string;
    address: string;
    itemPrice: string;
    shipping: string;
    total: string;
    /** Total label while no governorate is chosen, so shipping is not included yet. */
    totalNoShipping: string;
    startsFrom: string;
    plusShipping: string;
    missingGov: string;
    missingAddress: string;
    missingShipping: string;
  };
  /**
   * How payment works, shown as an animated timeline: nothing is paid until the client
   * has seen and approved their design.
   */
  payFlow: {
    badge: string;
    title: string;
    design: string;
    approve: string;
    deposit: string;
    delivery: string;
    methods: string;
  };
  /** Caption under the send button: what happens when it is tapped. */
  noticeDesc: string;
  /** Label of the compact order bar on phones. */
  mobileBarTotal: string;
  btnWaText: string;
  footerCopy: string;
  /** Shown when the order is sent with required fields missing. */
  validation: {
    intro: string;
    product: string;
    pet: string;
    design: string;
    color: string;
    size: string;
    name: string;
    phone: string;
    gov: string;
    address: string;
  };
  /** Preview caption before the apparel and design are picked. */
  previewHint: string;
  /** Paw-print progress trail: title and "2 of 5" style counter. */
  pawTrail: { title: string; of: string; done: string };
  waError: string;
  sizeChart: { title: string; size: string; chest: string; length: string; note: string };
  close: string;
  footerTitle: string;
  faqBtn: string;
  aboutBtn: string;
  termsBtn: string;
  faq: Section;
  about: Section;
  terms: Section;
  whatsapp: {
    greeting: string;
    intro: string;
    item: string;
    pet: string;
    design: string;
    color: string;
    size: string;
    name: string;
    phone: string;
    gov: string;
    address: string;
    itemPrice: string;
    shipping: string;
    total: string;
    deposit: string;
    photoLine: string;
  };
}
