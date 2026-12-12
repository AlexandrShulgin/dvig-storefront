import React from 'react';
import styles from './SidebarHeader.module.css';
import {
  HeadphonesIcon,
  SettingsIcon,
  SearchIcon
} from '@/features/Chat/Mobile/icons/ChatIcons';
import CancelCircleIcon from '@/ui/IconsV3/CancelCircleIcon';

interface SidebarHeaderProps {
  activeFilter?: 'all' | 'orders' | 'unread';
  onFilterChange?: (filter: 'all' | 'orders' | 'unread') => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onOpenSupport?: () => void;
  onOpenSettings?: () => void;
}

const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  activeFilter = 'all',
  onFilterChange,
  searchQuery = '',
  onSearchChange,
  onOpenSupport,
  onOpenSettings,
}) => {
  const handleToggleFilter = (filter: 'orders' | 'unread') => {
    if (!onFilterChange) return;
    onFilterChange(activeFilter === filter ? 'all' : filter);
  };

  return (
    <div className={styles.container}>
      <div className={styles.topRow}>
        <h2 className={styles.title}>Чаты</h2>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.actionButton}
            onClick={onOpenSupport}
            aria-label="Поддержка"
            title="Поддержка"
          >
            <HeadphonesIcon size={20} color="#161C19" />
          </button>

          <button
            type="button"
            className={styles.actionButton}
            onClick={onOpenSettings}
            aria-label="Настройки чатов"
            title="Настройки чатов"
          >
            <SettingsIcon size={20} color="#161C19" />
          </button>
        </div>
      </div>

      <div className={styles.searchContainer}>
        <div className={styles.searchIcon}>
          <SearchIcon size={18} color="#7A8580" />
        </div>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Найти в сообщениях"
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
        {searchQuery.trim().length > 0 && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={() => onSearchChange?.('')}
            aria-label="Очистить"
          >
            <CancelCircleIcon size={18} />
          </button>
        )}
      </div>

      <div className={styles.chipsContainer}>
        <button
          type="button"
          className={`${styles.chip} ${activeFilter === 'orders' ? styles.chipActive : ''}`}
          onClick={() => handleToggleFilter('orders')}
        >
          <span className={styles.chipText}>Заказы</span>
        </button>

        <button
          type="button"
          className={`${styles.chip} ${activeFilter === 'unread' ? styles.chipActive : ''}`}
          onClick={() => handleToggleFilter('unread')}
        >
          <span className={styles.chipText}>Непрочитанные</span>
        </button>
      </div>
    </div>
  );
};

export default SidebarHeader;
