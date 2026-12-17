import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { DESIGNS } from '../data/designs';
import type { ProductId } from '../data/site';

export interface ResponsiveSource {
  src: string;
  srcset: string;
}

/** A design with optimized image URLs, safe to serialize for the client script. */
export interface DesignClient {
  name: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  /** Large artwork for the zoom lightbox. */
  artwork: string;
  colors: {
    id: string;
    hex: string;
    nameAr: string;
    nameEn: string;
    mockups: Record<ProductId, ResponsiveSource>;
  }[];
}

/** The garment preview box is at most 400 CSS px wide. */
export const mockupSources = {
  widths: [400, 800],
  sizes: '(max-width: 440px) 90vw, 400px',
};

async function responsive(src: ImageMetadata): Promise<ResponsiveSource> {
  const img = await getImage({ src, width: 800, widths: mockupSources.widths, format: 'webp' });
  return { src: img.src, srcset: img.srcSet.attribute };
}

export async function getClientDesigns(): Promise<DesignClient[]> {
  return Promise.all(
    DESIGNS.map(async (d) => ({
      name: d.name,
      slug: d.slug,
      titleAr: d.titleAr,
      titleEn: d.titleEn,
      descAr: d.descAr,
      descEn: d.descEn,
      artwork: (await getImage({ src: d.artwork, width: 1080, format: 'webp' })).src,
      colors: await Promise.all(
        d.colors.map(async (c) => ({
          id: c.id,
          hex: c.hex,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          mockups: {
            tshirt: await responsive(c.mockups.tshirt),
            hoodie: await responsive(c.mockups.hoodie),
          },
        })),
      ),
    })),
  );
}
