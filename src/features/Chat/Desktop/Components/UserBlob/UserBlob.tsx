import type { LongPressEvent } from '@/hooks/useLongPress';
import React, { useMemo } from 'react';
import styles from './UserBlob.module.css';
import ReplySnippet from '../ReplySnippet/ReplySnippet';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import BlobTail from '../BlobTail/BlobTail';

import { useLongPress } from '../../../../../hooks/useLongPress';
import { useIsMobile } from '@/hooks/useIsMobile';

import AudioMessagePlayer from '../AudioMessagePlayer/AudioMessagePlayer';
import { ChatAttachment } from '@/app/api/chat';
import { useBubbleAutoBalance } from '../../hooks/useBubbleAutoBalance';

interface UserBlobProps {
  text: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
  audioUrl?: string;
  attachments?: ChatAttachment[];
  reply?: {
    id?: number | string;
    name: string;
    text: string;
  };
  onReply?: () => void;
  onReplySnippetClick?: (replyId?: number | string, replyText?: string) => void;
  onLongPress?: (e?: LongPressEvent) => void;
}

const getAttUrl = (att: ChatAttachment): string => att.url || att.file_url || '';
const getAttName = (att: ChatAttachment): string => att.original_name || att.file_name || '';
const getAttType = (att: ChatAttachment): string => (att.attachment_type || att.file_type || '').toLowerCase();
const getAttMime = (att: ChatAttachment): string => (att.mime_type || '').toLowerCase();

const isAudioAtt = (att: ChatAttachment): boolean => {
  const type = getAttType(att);
  const mime = getAttMime(att);
  const name = getAttName(att);
  const url = getAttUrl(att);
  return (
    type === 'audio' ||
    mime.startsWith('audio/') ||
    name.startsWith('voice_') ||
    name.endsWith('.webm') ||
    name.endsWith('.ogg') ||
    name.endsWith('.mp3') ||
    name.endsWith('.wav') ||
    url.includes('.webm') ||
    url.includes('.ogg') ||
    url.includes('.mp3') ||
    url.includes('.wav')
  );
};

const isImageAtt = (att: ChatAttachment): boolean => {
  if (isAudioAtt(att)) return false;
  const type = getAttType(att);
  const mime = getAttMime(att);
  const name = getAttName(att);
  const url = getAttUrl(att);
  return (
    type === 'image' ||
    mime.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(name) ||
    /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url)
  );
};

const isFileAtt = (att: ChatAttachment): boolean => {
  return !isAudioAtt(att) && !isImageAtt(att);
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const UserBlob: React.FC<UserBlobProps> = ({
  text,
  time,
  status = 'sent',
  audioUrl,
  attachments,
  reply,
  onReply,
  onReplySnippetClick,
  onLongPress
}) => {
  const isMobile = useIsMobile();
  
  const firstAudioAtt = useMemo(() => attachments?.find(isAudioAtt), [attachments]);
  const effectiveAudioUrl = audioUrl || (firstAudioAtt ? getAttUrl(firstAudioAtt) : undefined) || (
    (text.startsWith('blob:') || (text.startsWith('http') && (text.includes('.webm') || text.includes('.ogg') || text.includes('.mp3') || text.includes('.wav'))))
      ? text
      : undefined
  );
  const isAudio = Boolean(effectiveAudioUrl);

  const imageAtts = useMemo(() => attachments?.filter(isImageAtt) || [], [attachments]);
  const fileAtts = useMemo(() => attachments?.filter(isFileAtt) || [], [attachments]);

  const isRedundantText = useMemo(() => {
    if (!text) return true;
    if (isAudio) return true;
    if (attachments && attachments.length > 0) {
      const cleanText = text.trim();
      return attachments.some(att => {
        const name = getAttName(att).trim();
        return cleanText === name || (name && cleanText.includes(name)) || cleanText.startsWith('voice_');
      });
    }
    return false;
  }, [text, attachments, isAudio]);

  const isOnlyEmojis = useMemo(() => {
    if (isAudio || (attachments && attachments.length > 0)) return false;
    const emojiRegex = /^(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])+$/g;
    const cleanText = text.replace(/\s/g, '');
    return cleanText.length > 0 && cleanText.match(emojiRegex) && [...cleanText].length <= 3;
  }, [text, isAudio, attachments]);

  const isSingleEmoji = useMemo(() => {
    if (!isOnlyEmojis) return false;
    const cleanText = text.replace(/\s/g, '');
    return [...cleanText].length === 1;
  }, [isOnlyEmojis, text]);

  const longPressProps = useLongPress((e) => {
    if (onLongPress) onLongPress(e);
  });

  const { containerRef, textRef, metaRef } = useBubbleAutoBalance([text, time, status, isMobile]);

  return (
    <div className={styles.wrapper}>
      <div 
        className={styles.blobContainer}
        data-message-bubble="true"
        onContextMenu={(e) => {
          e.preventDefault();
          if (onLongPress) onLongPress(e);
        }}
      >
        <div 
          ref={containerRef}
          className={`${styles.container} ${isSingleEmoji ? styles.singleEmojiContainer : isOnlyEmojis ? styles.bigEmojiContainer : ''}`}
          {...longPressProps}
        >
          {reply && (
            <ReplySnippet
              name={reply.name}
              text={reply.text}
              variant="user"
              onClick={() => onReplySnippetClick?.(reply.id, reply.text)}
            />
          )}
          
          {isAudio && effectiveAudioUrl ? (
            <AudioMessagePlayer
              audioUrl={effectiveAudioUrl}
              timestamp={time}
              isRead={status === 'read'}
              initialDuration={(firstAudioAtt)?.duration || (firstAudioAtt)?.durationSec}
            />
          ) : (
            <>
              {imageAtts.length > 0 && (
                <div className={styles.imageGrid}>
                  {imageAtts.map((att, idx) => (
                    <img
                      key={att.id || idx}
                      src={getAttUrl(att)}
                      alt={getAttName(att) || 'Изображение'}
                      className={styles.imageAttachment}
                      onClick={() => window.open(getAttUrl(att), '_blank')}
                    />
                  ))}
                </div>
              )}

              {fileAtts.length > 0 && (
                <div className={styles.attachmentsContainer}>
                  {fileAtts.map((att, idx) => (
                    <a
                      key={att.id || idx}
                      href={getAttUrl(att)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.fileCard}
                      download={getAttName(att)}
                    >
                      <div className={styles.fileIcon}>
                        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M18.3614 7.07609L13.5489 2.26359C13.485 2.19977 13.4092 2.14916 13.3257 2.11466C13.2423 2.08015 13.1528 2.06243 13.0625 2.0625H4.8125C4.44783 2.0625 4.09809 2.20737 3.84023 2.46523C3.58237 2.72309 3.4375 3.07283 3.4375 3.4375V18.5625C3.4375 18.9272 3.58237 19.2769 3.84023 19.5348C4.09809 19.7926 4.44783 19.9375 4.8125 19.9375H17.1875C17.5522 19.9375 17.9019 19.7926 18.1598 19.5348C18.4176 19.2769 18.5625 18.9272 18.5625 18.5625V7.5625C18.5626 7.47219 18.5448 7.38275 18.5103 7.29929C18.4758 7.21583 18.4252 7.13999 18.3614 7.07609ZM13.5489 14.2364L11.4864 16.2989C11.4226 16.3628 11.3467 16.4135 11.2633 16.4481C11.1798 16.4827 11.0903 16.5005 11 16.5005C10.9097 16.5005 10.8202 16.4827 10.7367 16.4481C10.6533 16.4135 10.5774 16.3628 10.5136 16.2989L8.45109 14.2364C8.32209 14.1074 8.24962 13.9324 8.24962 13.75C8.24962 13.5676 8.32209 13.3926 8.45109 13.2636C8.5801 13.1346 8.75506 13.0621 8.9375 13.0621C9.11994 13.0621 9.2949 13.1346 9.42391 13.2636L10.3125 14.153V10.3125C10.3125 10.1302 10.3849 9.9553 10.5139 9.82636C10.6428 9.69743 10.8177 9.625 11 9.625C11.1823 9.625 11.3572 9.69743 11.4861 9.82636C11.6151 9.9553 11.6875 10.1302 11.6875 10.3125V14.153L12.5761 13.2636C12.7051 13.1346 12.8801 13.0621 13.0625 13.0621C13.2449 13.0621 13.4199 13.1346 13.5489 13.2636C13.6779 13.3926 13.7504 13.5676 13.7504 13.75C13.7504 13.9324 13.6779 14.1074 13.5489 14.2364ZM13.0625 7.5625V3.78125L16.8438 7.5625H13.0625Z" fill="white" />
                        </svg>
                      </div>
                      <div className={styles.fileMeta}>
                        <span className={styles.fileName}>{getAttName(att) || 'Файл'}</span>
                        {att.file_size ? <span className={styles.fileSize}>{formatFileSize(att.file_size)}</span> : null}
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {isSingleEmoji ? (
                <>
                  <span className={styles.singleEmoji}>{text}</span>
                  <div className={styles.singleEmojiBadge}>
                    <span className={styles.time}>{time}</span>
                    <div className={styles.status}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1.3335 8.83955L3.05736 10.6379C3.5018 11.1016 3.72402 11.3334 4.00016 11.3334C4.2763 11.3334 4.49853 11.1016 4.94297 10.6379L10.6668 4.66669" stroke={status === 'read' ? "#34C759" : "white"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14.6668 4.66669L8.66683 10.926C8.4851 11.1156 8.39423 11.2104 8.29616 11.261C8.10963 11.3575 7.8907 11.3575 7.70416 11.261C7.60616 11.2104 7.51523 11.1156 7.3335 10.926" stroke={status === 'read' ? "#34C759" : "white"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </>
              ) : isOnlyEmojis ? (
                <>
                  <span className={styles.bigEmoji}>{text}</span>
                  <div className={styles.emojiGlassBadge}>
                    <span className={styles.time}>{time}</span>
                    <div className={styles.status}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1.3335 8.83955L3.05736 10.6379C3.5018 11.1016 3.72402 11.3334 4.00016 11.3334C4.2763 11.3334 4.49853 11.1016 4.94297 10.6379L10.6668 4.66669" stroke={status === 'read' ? "#34C759" : "white"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14.6668 4.66669L8.66683 10.926C8.4851 11.1156 8.39423 11.2104 8.29616 11.261C8.10963 11.3575 7.8907 11.3575 7.70416 11.261C7.60616 11.2104 7.51523 11.1156 7.3335 10.926" stroke={status === 'read' ? "#34C759" : "white"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </>
              ) : (
                (!isRedundantText || (imageAtts.length === 0 && fileAtts.length === 0)) && (
                  <span className={styles.text} ref={textRef}>
                    {text}
                    <span className={styles.meta} ref={metaRef}>
                      <span className={styles.time}>{time}</span>
                      <div className={styles.status}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1.3335 8.83955L3.05736 10.6379C3.5018 11.1016 3.72402 11.3334 4.00016 11.3334C4.2763 11.3334 4.49853 11.1016 4.94297 10.6379L10.6668 4.66669" stroke={status === 'read' ? "#34C759" : "#7A8580"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M14.6668 4.66669L8.66683 10.926C8.4851 11.1156 8.39423 11.2104 8.29616 11.261C8.10963 11.3575 7.8907 11.3575 7.70416 11.261C7.60616 11.2104 7.51523 11.1156 7.3335 10.926" stroke={status === 'read' ? "#34C759" : "#7A8580"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    </span>
                  </span>
                )
              )}

              {isRedundantText && !isOnlyEmojis && (imageAtts.length > 0 || fileAtts.length > 0) && (
                <div className={imageAtts.length > 0 ? styles.photoMetaBadge : styles.metaOverlay}>
                  <span className={imageAtts.length > 0 ? styles.photoTime : styles.time}>{time}</span>
                  <div className={styles.status}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1.3335 8.83955L3.05736 10.6379C3.5018 11.1016 3.72402 11.3334 4.00016 11.3334C4.2763 11.3334 4.49853 11.1016 4.94297 10.6379L10.6668 4.66669" stroke={imageAtts.length > 0 ? "white" : (status === 'read' ? "#34C759" : "#7A8580")} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M14.6668 4.66669L8.66683 10.926C8.4851 11.1156 8.39423 11.2104 8.29616 11.261C8.10963 11.3575 7.8907 11.3575 7.70416 11.261C7.60616 11.2104 7.51523 11.1156 7.3335 10.926" stroke={imageAtts.length > 0 ? "white" : (status === 'read' ? "#34C759" : "#7A8580")} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              )}
            </>
          )}
          {!isOnlyEmojis && <BlobTail position="right" color="#D9FDD3" />}
        </div>
        {!isMobile && <SwipeIndicator side="left" onClick={onReply || (() => {})} />}
      </div>
    </div>
  );
};

export default UserBlob;
