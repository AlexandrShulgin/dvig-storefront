import styles from "./page.module.css";
import Main from "@/features/Main/Desktop/Main";
import { generatePageMetadata, getCachedSeoData } from '@/utils/seo'
import { Metadata } from 'next'
import JsonLd from "@/ui/JsonLd/JsonLd";
import SeoLogger from "@/ui/SeoLogger/SeoLogger";
import { independentStorefront, publicMetadata, siteName, siteOrigin } from '@/utils/siteSeo'

export async function generateMetadata(): Promise<Metadata> {
  if (independentStorefront) return publicMetadata('/', 'ДВИГ.РУ — каталог автозапчастей', 'Поиск автозапчастей по артикулу, марке и модели автомобиля.')
  return generatePageMetadata({})
}

export default async function Home() {
  const seoData = independentStorefront ? null : await getCachedSeoData({})

  return (
    <div className={styles.pageWrapper}>
      {!independentStorefront && <SeoLogger params={{}} />}
      <JsonLd data={seoData?.json_ld?.length ? seoData.json_ld : [
        { '@type': 'WebSite', name: siteName, url: siteOrigin.href, inLanguage: 'ru' },
      ]} />
      <div className={styles.page}>
        {<Main />}
      </div>
    </div>
  );
}
