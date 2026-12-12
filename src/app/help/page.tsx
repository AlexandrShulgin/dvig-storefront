import HelpContainer from '@/features/Help/HelpContainer'
import JsonLd from '@/ui/JsonLd/JsonLd'
import { breadcrumbs, publicMetadata, siteOrigin } from '@/utils/siteSeo'

export const metadata = publicMetadata('/help', 'Помощь | ДВИГ.РУ', 'Помощь с покупкой, получением и возвратом автозапчастей.')

export default function HelpPage() {
  return (
    <>
      <JsonLd data={[
        breadcrumbs([['Главная', '/'], ['Помощь', '/help']]),
        { '@type': 'WebPage', name: 'Помощь', url: new URL('/help', siteOrigin).href, inLanguage: 'ru' },
      ]} />
      <HelpContainer />
    </>
  )
}
