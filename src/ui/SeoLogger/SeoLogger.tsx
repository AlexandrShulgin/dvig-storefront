'use client'

import { useEffect } from 'react';
import { SeoMetaParams } from '@/app/api/seo/meta';

interface SeoLoggerProps {
  params: SeoMetaParams;
}

const SeoLogger: React.FC<SeoLoggerProps> = ({ params }) => {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;

    console.info('Параметры для сео (Client)', params);

    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) searchParams.append(key, String(value));
    });
    const queryString = searchParams.toString();
    const hostname = process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.ru';
    console.info(`SEO API URL (Client): https://${hostname}/api/seo/meta${queryString ? `?${queryString}` : ''}`);
  }, [params]);

  return null;
};

export default SeoLogger;
