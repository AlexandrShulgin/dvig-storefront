import { Metadata } from 'next';
import { cache } from 'react';
import { isAxiosError } from 'axios';
import { SeoMetaResponse, getSeoMeta, SeoMetaParams } from '@/app/api/seo/meta';
import { Category } from '@/app/api/used_parts/categories';

const VALID_OG_TYPES = ['website', 'article', 'book', 'profile', 'music.song', 'music.album', 'music.playlist', 'music.radio_station', 'video.movie', 'video.episode', 'video.tv_show', 'video.other'] as const;
type OgType = typeof VALID_OG_TYPES[number];

const validateOgType = (type?: string): OgType => {
  if (type && VALID_OG_TYPES.includes(type as OgType)) {
    return type as OgType;
  }
  return 'website';
};

export const getMetadataFromSeo = (seo: SeoMetaResponse): Metadata => {
  const domain = `https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.ru'}`;
  const canonicalUrl = seo.canonical_url || seo.canonical;

  return {
    metadataBase: new URL(domain),
    title: seo.title,
    description: seo.description,
    keywords: Array.isArray(seo.keywords) ? seo.keywords : (seo.keywords ? [seo.keywords] : undefined),
    robots: seo.robots || 'index, follow',
    icons: {
      icon: '/icons/favicon.svg',
      apple: '/icons/pwa-192.png',
    },
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      title: seo.og?.title || seo.title,
      description: seo.og?.description || seo.description,
      url: seo.og?.url || canonicalUrl,
      images: seo.og?.image ? [seo.og.image] : [],
      type: validateOgType(seo.og?.type),
      siteName: seo.og?.site_name || 'Двиг.ру',
    },
    twitter: {
      title: seo.twitter?.title || seo.title,
      description: seo.twitter?.description || seo.description,
      images: seo.twitter?.image ? [seo.twitter.image] : (seo.og?.image ? [seo.og.image] : []),
      card: (seo.twitter?.card === 'summary_large_image' ? 'summary_large_image' : 'summary_large_image'),
      site: seo.twitter?.site_name || 'Двиг.ру',
    },
    other: seo.twitter?.url ? {
      'twitter:url': seo.twitter.url,
    } : undefined,
  };
};

export interface ExtractedCatalogData {
  metaParams: SeoMetaParams;
  categorySlug?: string;
  markSlug?: string;
  modelSlug?: string;
  generationSlug?: string;
  bodySlug?: string;
  engineSlug?: string;
  modificationSlug?: string;
}

export const parseCatalogSlug = (slug: string[]): ExtractedCatalogData => {
  const metaParams: SeoMetaParams = {
    page_type: 'catalog',
  };

  let categorySlug: string | undefined;
  let markSlug: string | undefined;
  let modelSlug: string | undefined;
  let generationSlug: string | undefined;
  let bodySlug: string | undefined;
  let engineSlug: string | undefined;
  let modificationSlug: string | undefined;

  const suffixRegex = /^(.+)-(\d+)(mark|mod|c|m|g|k|e)$/i;

  for (const segment of slug) {
    if (!segment || segment === 'all') continue;

    const match = segment.match(suffixRegex);
    if (match) {
      const slugPart = match[1];
      const id = parseInt(match[2], 10);
      const suffix = match[3].toLowerCase();

      switch (suffix) {
        case 'c':
          metaParams.category_id = id;
          categorySlug = slugPart;
          break;
        case 'mark':
          metaParams.mark_id = id;
          markSlug = slugPart;
          break;
        case 'm':
          metaParams.model_id = id;
          modelSlug = slugPart;
          break;
        case 'g':
          metaParams.generation_id = id;
          generationSlug = slugPart;
          break;
        case 'k':
          metaParams.body_id = id;
          bodySlug = slugPart;
          break;
        case 'e':
          metaParams.engine_id = id;
          engineSlug = slugPart;
          break;
        case 'mod':
          metaParams.modification_id = id;
          modificationSlug = slugPart;
          break;
      }
    } else {
      if (!categorySlug) {
        categorySlug = segment;
      }
    }
  }

  return {
    metaParams,
    categorySlug,
    markSlug,
    modelSlug,
    generationSlug,
    bodySlug,
    engineSlug,
    modificationSlug,
  };
};

export const getCategoryIdFromSlug = (categories: Category[], targetSlug?: string): number | undefined => {
  if (!targetSlug) return undefined;

  let foundId: number | undefined;
  const find = (items: Category[]) => {
    for (const item of items) {
      if (item.slug === targetSlug) {
        foundId = item.id;
        return true;
      }
      if (item.children && find(item.children)) return true;
    }
    return false;
  };

  find(categories);
  return foundId;
};

const fetchSeoData = cache(async (cacheKey: string): Promise<SeoMetaResponse | null> => {
  const params: SeoMetaParams = JSON.parse(cacheKey);
  try {
    return await getSeoMeta(params);
  } catch (error) {
    if (isAxiosError(error)) {
      console.error('Failed to fetch SEO data:', {
        message: error.message,
        status: error.response?.status,
        retryAfter: error.response?.headers['retry-after'],
      });
    } else {
      console.error('Failed to fetch SEO data:', error instanceof Error ? error.message : String(error));
    }
    return null;
  }
});

export const getCachedSeoData = (params: SeoMetaParams): Promise<SeoMetaResponse | null> => {
  const sortedParams = Object.fromEntries(Object.keys(params).sort().map((key) => [key, params[key]]));
  return fetchSeoData(JSON.stringify(sortedParams));
};

export const generatePageMetadata = async (params: SeoMetaParams): Promise<Metadata> => {
  const seoData = await getCachedSeoData(params);
  if (!seoData) {
    return {
      title: 'ДВИГ — Автозапчасти',
      description: 'Магазин автозапчастей и автотоваров',
      icons: {
        icon: '/icons/favicon.svg',
        apple: '/icons/pwa-192.png',
      },
    };
  }
  return getMetadataFromSeo(seoData);
};
