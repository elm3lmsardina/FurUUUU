import type { ImageMetadata } from 'astro';
import type { ProductId } from './site';

import retroArt from '../assets/designs/retro-art.jpg';
import retroTshirtBlack from '../assets/designs/retro-tshirt-black.jpg';
import retroTshirtLilac from '../assets/designs/retro-tshirt-lilac.jpg';
import retroTshirtOlive from '../assets/designs/retro-tshirt-olive.jpg';
import retroHoodieBlack from '../assets/designs/retro-hoodie-black.jpg';
import retroHoodieLilac from '../assets/designs/retro-hoodie-lilac.jpg';
import retroHoodieOlive from '../assets/designs/retro-hoodie-olive.jpg';

import vintageArt from '../assets/designs/90s-art.jpg';
import vintageTshirtRed from '../assets/designs/90s-tshirt-red.jpg';
import vintageTshirtBlue from '../assets/designs/90s-tshirt-blue.jpg';
import vintageTshirtPurple from '../assets/designs/90s-tshirt-purple.jpg';
import vintageHoodieRed from '../assets/designs/90s-hoodie-red.jpg';
import vintageHoodieBlue from '../assets/designs/90s-hoodie-blue.jpg';
import vintageHoodiePurple from '../assets/designs/90s-hoodie-purple.jpg';

import mugshotArt from '../assets/designs/mugshot-art.jpg';
import mugshotTshirt from '../assets/designs/mugshot-tshirt.jpg';
import mugshotHoodie from '../assets/designs/mugshot-hoodie.jpg';
import mugshotTshirtBlack from '../assets/designs/mugshot-tshirt-black.jpg';
import mugshotHoodieBlack from '../assets/designs/mugshot-hoodie-black.jpg';

export interface DesignColor {
  id: string;
  hex: string;
  nameAr: string;
  nameEn: string;
  mockups: Record<ProductId, ImageMetadata>;
}

export interface Design {
  /** Short id used for element ids. */
  slug: string;
  /** Display name; also sent in the WhatsApp order message. */
  name: string;
  artwork: ImageMetadata;
  subAr: string;
  subEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  colors: DesignColor[];
}

export const DESIGNS: Design[] = [
  {
    slug: 'retro',
    name: 'Retro Circle',
    artwork: retroArt,
    subAr: 'إطار دائري ريترو',
    subEn: 'Retro Checkered Circle',
    titleAr: 'Retro Circle — إطار دائري ريترو',
    titleEn: 'Retro Circle — Checkered Frame',
    descAr: 'تصميم أليفك داخل دائرة مربعات ريترو مع اسم أليفك بخط مميز.',
    descEn: 'Your pet framed in a retro checkered circle with custom name lettering.',
    colors: [
      { id: 'black', hex: '#1A1A1A', nameAr: 'أسود', nameEn: 'Black', mockups: { tshirt: retroTshirtBlack, hoodie: retroHoodieBlack } },
      { id: 'lilac', hex: '#C8A2C8', nameAr: 'ليلاك / موف فاتح', nameEn: 'Lilac / Soft Purple', mockups: { tshirt: retroTshirtLilac, hoodie: retroHoodieLilac } },
      { id: 'olive-green', hex: '#556B2F', nameAr: 'أخضر زيتوني', nameEn: 'Olive Green', mockups: { tshirt: retroTshirtOlive, hoodie: retroHoodieOlive } },
    ],
  },
  {
    slug: 'vintage',
    name: '90s Vintage',
    artwork: vintageArt,
    subAr: 'بوستر فينتدج',
    subEn: '90s Vintage Poster',
    titleAr: '90s Vintage — بوستر فينتدج',
    titleEn: '90s Vintage — Graphic Tee Style',
    descAr: 'تصميم بوسترات التسعينات الجريء بأكثر من لقطة لأليفك مع اسم كبير وتأثيرات ريترو.',
    descEn: 'Bold 90s bootleg-style multi-pose collage of your pet with retro typography.',
    colors: [
      { id: 'red', hex: '#B91C1C', nameAr: 'أحمر', nameEn: 'Red', mockups: { tshirt: vintageTshirtRed, hoodie: vintageHoodieRed } },
      { id: 'blue', hex: '#1D4ED8', nameAr: 'أزرق', nameEn: 'Blue', mockups: { tshirt: vintageTshirtBlue, hoodie: vintageHoodieBlue } },
      { id: 'purple', hex: '#6D28D9', nameAr: 'بنفسجي', nameEn: 'Purple', mockups: { tshirt: vintageTshirtPurple, hoodie: vintageHoodiePurple } },
    ],
  },
  {
    slug: 'mugshot',
    name: 'Mugshot Lines',
    artwork: mugshotArt,
    subAr: 'خطوط كلاسيك',
    subEn: 'Classic Line Portrait',
    titleAr: 'Mugshot Lines — خطوط كلاسيك',
    titleEn: 'Mugshot Lines — Minimalist Portrait',
    descAr: 'بورتريه فني واضح لأليفك على خلفية خطوط أفقية مع شريط الاسم بالأسفل.',
    descEn: 'Clean, high-contrast pet portrait over horizontal height-chart lines with a name bar.',
    colors: [
      { id: 'white', hex: '#FFFFFF', nameAr: 'أبيض', nameEn: 'White', mockups: { tshirt: mugshotTshirt, hoodie: mugshotHoodie } },
      { id: 'black', hex: '#1A1A1A', nameAr: 'أسود', nameEn: 'Black', mockups: { tshirt: mugshotTshirtBlack, hoodie: mugshotHoodieBlack } },
    ],
  },
];
