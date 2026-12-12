import TextPage from '@/features/TextPage/TextPage';

import styles from './page.module.css';
import { publicMetadata } from '@/utils/siteSeo';

export const metadata = publicMetadata('/privacy', 'Политика конфиденциальности | ДВИГ.РУ',
  'Информация об обработке персональных данных пользователей ДВИГ.РУ.');

export default function Page() {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.page}>
        <TextPage />
      </div>
    </div>
  );
}
