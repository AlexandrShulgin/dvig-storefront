import React, { useState } from 'react';
import styles from './ChatInstance.module.css';
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera';
import {
  CheckCheckGreyIcon,
  CheckCheckGreenIcon,
  PinIcon,
  MicIcon,
  DocumentIcon,
  PlayVideoIcon,
  LightningIcon,
} from '@/features/Chat/Mobile/icons/ChatIcons';
import { ChatTypingIndicator } from '@/features/Chat/Components/ChatTypingIndicator/ChatTypingIndicator';

export interface ChatInstanceProps {
  id: number;
  name: string;
  isOnline?: boolean;
  price?: string;
  productName?: string;
  extraCount?: number;
  message?: string;
  messageType?: 'text' | 'photo' | 'multi_photos' | 'typing' | 'wave' | 'voice' | 'video' | 'doc';
  photoThumbnail?: string;
  multiThumbnails?: string[];
  photosCount?: string;
  time?: string;
  avatar?: string;
  isOrder?: boolean;
  status?: 'sent' | 'delivered' | 'read' | 'none';
  unreadCount?: number;
  isPinned?: boolean;
  isActive?: boolean;
  hasBottomBorder?: boolean;
  onClick?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  onTogglePin?: () => void;
  onDelete?: () => void;
}

const ChatInstance: React.FC<ChatInstanceProps> = ({
  name,
  isOnline,
  price,
  productName,
  extraCount,
  message,
  messageType = 'text',
  photoThumbnail,
  multiThumbnails,
  photosCount,
  time,
  status = 'none',
  unreadCount = 0,
  isPinned = false,
  isActive = false,
  hasBottomBorder = false,
  avatar,
  isOrder = false,
  onClick,
  onContextMenu,
  onTogglePin,
  onDelete
}) => {
  const [hasError, setHasError] = useState(false);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onContextMenu?.(e);
  };

  const isValidAvatar =
    typeof avatar === 'string' &&
    avatar.trim() !== '' &&
    !avatar.includes('placeholder');

  return (
    <>
      <div
        className={`${styles.container} ${isActive ? styles.active : ''}`}
        onClick={onClick}
        onContextMenu={handleContextMenu}
      >
        <div className={styles.avatarWrapper}>
          <div className={styles.avatarContainer}>
            {isValidAvatar && !hasError ? (
              <img
                src={avatar}
                alt=""
                className={styles.avatar}
                loading="lazy"
                decoding="async"
                onError={() => setHasError(true)}
              />
            ) : (
              <div className={styles.avatarPlaceholder}>
                <NoPhotoCamera width={28} height={28} color="#D9DEDA" />
              </div>
            )}
          </div>
          {isOrder && (
            <div className={styles.orderBadge}>
              <LightningIcon size={12} />
            </div>
          )}
        </div>

        <div className={styles.content}>
          <div className={styles.topRow}>
            <div className={styles.nameGroup}>
              <span className={styles.name}>{name}</span>
              {isOnline && <span className={styles.onlineDot} />}
            </div>
            <div className={styles.timeGroup}>
              {status === 'read' && <CheckCheckGreenIcon size={18} color="#34C759" />}
              {status === 'sent' && <CheckCheckGreyIcon size={18} color="#7A8580" />}
              {time && <span className={styles.time}>{time}</span>}
            </div>
          </div>

          {(price || productName) && (
            <div className={styles.productRow}>
              {price && <span className={styles.price}>{price}</span>}
              {price && productName && <span className={styles.productDivider}>&nbsp;·&nbsp;</span>}
              {productName && <span className={styles.productName}>{productName}</span>}
              {Boolean(extraCount && extraCount > 0) && (
                <span className={styles.extraCount}>{` +${extraCount}`}</span>
              )}
            </div>
          )}

          <div className={styles.bottomRow}>
            <div className={styles.messagePreview}>
              {messageType === 'typing' && <ChatTypingIndicator />}

              {messageType === 'photo' && (
                <div className={styles.mediaPreviewRow}>
                  {photoThumbnail && (
                    <img src={photoThumbnail} alt="" className={styles.miniThumb} />
                  )}
                  <span className={styles.previewText}>{message || 'Фотография'}</span>
                </div>
              )}

              {messageType === 'multi_photos' && (
                <div className={styles.mediaPreviewRow}>
                  <div className={styles.multiThumbs}>
                    {multiThumbnails && multiThumbnails.length > 0 ? (
                      multiThumbnails.slice(0, 3).map((thumb, idx) => (
                        <img key={idx} src={thumb} alt="" className={styles.miniPhotoThumb} />
                      ))
                    ) : (
                      <div className={styles.miniPhotoThumb} />
                    )}
                  </div>
                  <span className={styles.previewText}>{photosCount || message || 'фото'}</span>
                </div>
              )}

              {messageType === 'voice' && (
                <div className={styles.mediaPreviewRow}>
                  <MicIcon size={16} color="#5E686C" />
                  <span className={styles.previewText}>{message || 'Голосовое сообщение'}</span>
                </div>
              )}

              {messageType === 'video' && (
                <div className={styles.mediaPreviewRow}>
                  <PlayVideoIcon size={16} />
                  <span className={styles.previewText}>{message || 'Видео'}</span>
                </div>
              )}

              {messageType === 'doc' && (
                <div className={styles.mediaPreviewRow}>
                  <DocumentIcon size={16} color="#5E686C" />
                  <span className={styles.previewText}>{message || 'Файл'}</span>
                </div>
              )}

              {(messageType === 'text' || messageType === 'wave') && (
                <span className={styles.previewText}>{message}</span>
              )}
            </div>

            <div className={styles.badgeRow}>
              {isPinned && <PinIcon size={16} color="#AEB8BC" />}
              {Boolean(unreadCount && unreadCount > 0) && (
                <div className={styles.unreadBadge}>{unreadCount}</div>
              )}
            </div>
          </div>
        </div>

        {hasBottomBorder && <div className={styles.separator} />}
      </div>
    </>
  );
};

export default ChatInstance;