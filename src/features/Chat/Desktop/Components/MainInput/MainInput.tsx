import type { ChatMediaFile } from '@/app/api/chat';
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MainInput.module.css';
import EmojiDropdown from '../EmojiDropdown/EmojiDropdown';
import AttachDropdown from '../AttachDropdown/AttachDropdown';
import { useClickOutside } from '../../../../../hooks/useClickOutside';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useChatWsStore } from '@/store/chatWsStore';
import { validateChatFile } from '@/app/api/chat';
import { useAuthStore } from '@/store/authStore';

interface MainInputProps {
  roomId?: number;
  replyTo: { id?: number; name: string; text: string } | null;
  setReplyTo: React.Dispatch<React.SetStateAction<{ id?: number; name: string; text: string } | null>>;
  onEmojiToggle?: (isOpen: boolean) => void;
  onSendMessage?: (text: string, replyToId?: number | null) => void;
  onSendFile?: (file: File, text?: string, replyToId?: number | null) => void;
  onSendFiles?: (files: File[], text?: string, replyToId?: number | null) => void;
  value?: string;
  onChange?: (val: string) => void;
  topSlot?: React.ReactNode;
  onHeightChange?: (height: number) => void;
  isElevated?: boolean;
}

const MainInput: React.FC<MainInputProps> = ({
  roomId,
  replyTo,
  setReplyTo,
  onEmojiToggle,
  onSendMessage,
  onSendFile,
  onSendFiles,
  value,
  onChange,
  topSlot,
  onHeightChange,
  isElevated,
}) => {
  const isMobile = useIsMobile();
  const user = useAuthStore((state) => state.user);
  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState(value ?? '');
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isMultiline, setIsMultiline] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isCancelledRef = useRef<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);
  const isStartingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (value !== undefined) {
      setMessage(value);
    }
  }, [value]);

  const emojiRef = useRef<HTMLDivElement>(null);
  const attachRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = composerRef.current;
    if (!el || !onHeightChange) return;

    const reportHeight = () => {
      const rect = el.getBoundingClientRect();
      if (rect.height > 0) {
        onHeightChange(rect.height);
      }
    };

    reportHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        reportHeight();
      });
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [onHeightChange, isRecording, isVoiceMode]);

  useClickOutside(emojiRef, () => setIsEmojiOpen(false));

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = 'auto';
    const scrollH = el.scrollHeight;
    const targetHeight = Math.min(Math.max(scrollH, 21), 105);
    el.style.height = `${targetHeight}px`;

    const isMulti = Boolean(replyTo || message.includes('\n') || targetHeight > 24);
    setIsMultiline(isMulti);
  }, [message, replyTo]);

  const isAuthorized = useAuthStore((state) => state.isAuthorized);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const isEffectiveAuthorized = isAuthorized || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.endsWith('.localhost') || window.location.hostname === 'dvig.test'));

  const startRecording = async () => {
    if (!isEffectiveAuthorized) {
      setAuthModalOpen(true);
      return;
    }
    if (isRecording || isStartingRef.current) return;
    isStartingRef.current = true;

    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        isStartingRef.current = false;
        setIsVoiceMode(true);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];
      isCancelledRef.current = false;
      setRecordingTime(0);

      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/ogg')
          ? 'audio/ogg'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      const startTime = Date.now();
      recorder.onstop = () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        if (!isCancelledRef.current && audioChunksRef.current.length > 0) {
          const blob = new Blob(audioChunksRef.current, { type: mimeType });
          const file = new File([blob], `voice_${Date.now()}.webm`, { type: mimeType });
          const elapsed = Math.max(1, Math.round((Date.now() - startTime) / 1000));
          const durStr = formatTime(elapsed);
          (file as ChatMediaFile).duration = durStr;
          (file as ChatMediaFile).durationSec = elapsed;
          handleSendFileValidated(file);
        }
        audioChunksRef.current = [];
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      isStartingRef.current = false;

      recordTimerRef.current = setInterval(() => {
        const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
        setRecordingTime(elapsedSeconds);
      }, 200);
    } catch (err) {
      console.warn('Microphone access error:', err);
      isStartingRef.current = false;
      setIsVoiceMode(true);
    }
  };

  const stopRecording = () => {
    isStartingRef.current = false;
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordingTime(0);
  };

  const stopAndSendRecording = () => {
    isCancelledRef.current = false;
    stopRecording();
  };

  const cancelRecording = () => {
    isCancelledRef.current = true;
    stopRecording();
  };

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isSubmittingRef = useRef(false);

  const handleSendMessage = () => {
    if (!isEffectiveAuthorized) {
      setAuthModalOpen(true);
      return;
    }
    const trimmed = message.trim();
    if (!trimmed && !replyTo) {
      return;
    }
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setTimeout(() => {
      isSubmittingRef.current = false;
    }, 400);

    if (trimmed) {
      if (onSendMessage) {
        onSendMessage(trimmed, replyTo?.id);
      }
      setMessage('');
      if (onChange) {
        onChange('');
      }
      setReplyTo(null);

      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  };

  const handleSendFileValidated = (file: File) => {
    if (!isEffectiveAuthorized) {
      setAuthModalOpen(true);
      return;
    }
    const validation = validateChatFile(file);
    if (!validation.valid) {
      return;
    }

    if (onSendFile) {
      onSendFile(file, message.trim() || undefined, replyTo?.id);
    }
    setMessage('');
    if (onChange) {
      onChange('');
    }
    setReplyTo(null);
  };

  const handleSendFilesValidated = (files: File[]) => {
    if (!isEffectiveAuthorized) {
      setAuthModalOpen(true);
      return;
    }
    const validFiles = files.filter((f) => validateChatFile(f).valid);
    if (validFiles.length === 0) {
      return;
    }

    const currentText = message.trim() || undefined;
    const currentReplyId = replyTo?.id;

    if (onSendFiles) {
      onSendFiles(validFiles, currentText, currentReplyId);
    } else if (onSendFile) {
      validFiles.forEach((file, idx) => {
        onSendFile(file, idx === 0 ? currentText : undefined, idx === 0 ? currentReplyId : null);
      });
    }

    setMessage('');
    if (onChange) {
      onChange('');
    }
    setReplyTo(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setMessage(val);
    if (onChange) {
      onChange(val);
    }

    if (roomId && roomId > 0 && val.trim()) {
      useChatWsStore.getState().sendTypingStart(roomId);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessage((prev) => {
      const next = prev + emoji;
      if (onChange) onChange(next);
      return next;
    });
    if (roomId && roomId > 0) {
      useChatWsStore.getState().sendTypingStart(roomId);
    }
  };

  const handleBlur = () => {
  };

  const prevRoomIdRef = useRef(roomId);
  useEffect(() => {
    prevRoomIdRef.current = roomId;
  }, [roomId]);

  if (isRecording || isVoiceMode) {
    return (
      <div ref={composerRef} className={styles.container} style={isElevated ? { zIndex: 10005 } : undefined}>
        <div className={styles.bottomBarWrapper}>
          <div className={styles.recordingRow}>
            <div className={styles.recordingLeft}>
              <div className={styles.recordingDot} />
              <span className={styles.recordingTimer}>{formatTime(recordingTime)}</span>
            </div>

            <button
              type="button"
              className={styles.recordingCancelBtn}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (isVoiceMode) setIsVoiceMode(false);
                else cancelRecording();
              }}
            >
              Отмена
            </button>

            <div className={styles.recordingRight}>
              <button
                type="button"
                className={styles.micButtonRecording}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (isVoiceMode) setIsVoiceMode(false);
                  else stopAndSendRecording();
                }}
                aria-label="Отправить запись"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15.75 6C15.75 3.92893 14.0711 2.25 12 2.25C9.92893 2.25 8.25 3.92893 8.25 6V12C8.25 14.0711 9.92893 15.75 12 15.75C14.0711 15.75 15.75 14.0711 15.75 12V6Z" stroke="white" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 18.75V22.5" stroke="white" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M18.75 12C18.75 13.7902 18.0388 15.5071 16.773 16.773C15.5071 18.0388 13.7902 18.75 12 18.75C10.2098 18.75 8.4929 18.0388 7.22703 16.773C5.96116 15.5071 5.25 13.7902 5.25 12" stroke="white" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }


  const hasTextOrReply = Boolean(message.length > 0 || replyTo);

  return (
    <div
      ref={composerRef}
      className={`${styles.container} ${isAttachOpen ? styles.containerActive : ''}`}
      style={isElevated ? { zIndex: 10005 } : undefined}
    >
      {topSlot && (
        <div className={styles.topSlotWrapper}>
          {topSlot}
        </div>
      )}
      <div className={styles.bottomBarWrapper}>
        {replyTo && (() => {
          const fullName = user?.full_name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim();
          const isReplyToSelf =
            replyTo.name === 'Я' ||
            Boolean(
              user &&
                replyTo.name &&
                ((user.first_name && replyTo.name === user.first_name) ||
                  (fullName && replyTo.name === fullName) ||
                  (user.username && replyTo.name === user.username) ||
                  (user.phone && replyTo.name === user.phone) ||
                  (user.email && replyTo.name === user.email))
            );
          const replyDisplayName = isReplyToSelf ? 'Я' : replyTo.name;

          return (
            <div className={styles.replyBar}>
              <div className={styles.replyBarInfo}>
                <span className={styles.replyBarName}>{replyDisplayName}</span>
                <span className={styles.replyBarText}>{replyTo.text}</span>
              </div>
              <button
                type="button"
                className={styles.replyBarCloseBtn}
                onClick={() => setReplyTo(null)}
                aria-label="Отменить ответ"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          );
        })()}

        <div className={styles.inputRow}>
          <div className={styles.attachContainer} ref={attachRef}>
            <button
              className={`${styles.iconButton} ${isAttachOpen ? styles.activeEmoji : ''} ${styles.mobileButton}`}
              onClick={() => setIsAttachOpen(!isAttachOpen)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21.1527 10.8995L12.1371 19.9151C10.0868 21.9653 6.76274 21.9653 4.71249 19.9151C2.66224 17.8648 2.66224 14.5407 4.71249 12.4904L13.7281 3.47483C15.0949 2.108 17.311 2.108 18.6778 3.47483C20.0446 4.84167 20.0446 7.05775 18.6778 8.42458L10.0158 17.0866C9.33237 17.7701 8.22433 17.7701 7.54092 17.0866C6.8575 16.4032 6.8575 15.2952 7.54092 14.6118L15.1423 7.01037" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {isAttachOpen && mounted && createPortal(
              <AttachDropdown
                onClose={() => setIsAttachOpen(false)}
                onSelectFile={handleSendFileValidated}
                onSelectFiles={handleSendFilesValidated}
                isMobile={Boolean(isMobile)}
              />,
              document.body
            )}
          </div>

          <div className={styles.mainContent}>
            <div
              className={`${styles.inputWrapper} ${isMultiline ? styles.inputWrapperMultiline : ''}`}
              ref={emojiRef}
            >
              {isEmojiOpen && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 20px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1000,
                    width: 'max-content',
                    maxWidth: 'calc(100vw - 32px)',
                  }}
                >
                  <EmojiDropdown
                    variant="static"
                    onSelect={handleEmojiSelect}
                    onClose={() => {
                      setIsEmojiOpen(false);
                      if (onEmojiToggle) onEmojiToggle(false);
                    }}
                  />
                </div>
              )}
              <div className={styles.textAreaRow}>
                <textarea
                  ref={textareaRef}
                  value={message}
                  onFocus={(e) => {
                    if (!isEffectiveAuthorized) {
                      e.target.blur();
                      setAuthModalOpen(true);
                    }
                  }}
                  onBlur={handleBlur}
                  onChange={handleTextChange}
                  onKeyDown={handleKeyDown}
                  placeholder={replyTo ? "Ответ на сообщение" : "Сообщение"}
                  className={styles.input}
                  rows={1}
                />
              </div>
            </div>
          </div>

          <div className={styles.rightActions}>
            {!isMobile && (
              <div className={styles.emojiContainer}>
                <button
                  className={`${styles.iconButton} ${isEmojiOpen ? styles.activeEmoji : ''}`}
                  onClick={() => setIsEmojiOpen(!isEmojiOpen)}
                >
                  {isEmojiOpen ? (
                    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6.19531 15.8058L11.0011 11.0001M11.0011 11.0001L15.8068 6.19434M11.0011 11.0001L6.19531 6.19434M11.0011 11.0001L15.8068 15.8058" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <g clipPath="url(#clip0_909_6008_d)">
                        <path d="M11 19.25C15.5563 19.25 19.25 15.5563 19.25 11C19.25 6.44365 15.5563 2.75 11 2.75C6.44365 2.75 2.75 6.44365 2.75 11C2.75 15.5563 6.44365 19.25 11 19.25Z" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M7.90625 10.3125C8.47579 10.3125 8.9375 9.85079 8.9375 9.28125C8.9375 8.71171 8.47579 8.25 7.90625 8.25C7.33671 8.25 6.875 8.71171 6.875 9.28125C6.875 9.85079 7.33671 10.3125 7.90625 10.3125Z" fill="#7A8580" />
                        <path d="M14.0938 10.3125C14.6633 10.3125 15.125 9.85079 15.125 9.28125C15.125 8.71171 14.6633 8.25 14.0938 8.25C13.5242 8.25 13.0625 8.71171 13.0625 9.28125C13.0625 9.85079 13.5242 10.3125 14.0938 10.3125Z" fill="#7A8580" />
                        <path d="M14.4375 13.0625C13.7242 14.2957 12.5271 15.125 11 15.125C9.47289 15.125 8.27578 14.2957 7.5625 13.0625" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                      <defs>
                        <clipPath id="clip0_909_6008_d">
                          <rect width="22" height="22" fill="white" />
                        </clipPath>
                      </defs>
                    </svg>
                  )}
                </button>
              </div>
            )}
            <button
              type="button"
              className={`${styles.iconButton} ${styles.mobileButton} ${hasTextOrReply ? styles.sendBtnActive : ''}`}
              onMouseDown={(e) => {
                if (hasTextOrReply) {
                  e.preventDefault();
                }
              }}
              onClick={(e) => {
                e.preventDefault();
                if (hasTextOrReply) {
                  handleSendMessage();
                } else {
                  startRecording();
                }
              }}
              aria-label={hasTextOrReply ? 'Отправить сообщение' : 'Записать голосовое сообщение'}
            >
              {hasTextOrReply ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M3.29106 3.3088C3.00745 3.18938 2.67967 3.25533 2.4643 3.47514C2.24894 3.69495 2.1897 4.02401 2.31488 4.30512L5.40752 11.25H13C13.4142 11.25 13.75 11.5858 13.75 12C13.75 12.4142 13.4142 12.75 13 12.75H5.40754L2.31488 19.6949C2.1897 19.976 2.24894 20.3051 2.4643 20.5249C2.67967 20.7447 3.00745 20.8107 3.29106 20.6912L22.2911 12.6913C22.5692 12.5742 22.75 12.3018 22.75 12C22.75 11.6983 22.5692 11.4259 22.2911 11.3088L3.29106 3.3088Z" fill="white" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_909_6015)">
                    <path d="M15.75 6C15.75 3.92893 14.0711 2.25 12 2.25C9.92893 2.25 8.25 3.92893 8.25 6V12C8.25 14.0711 9.92893 15.75 12 15.75C14.0711 15.75 15.75 14.0711 15.75 12V6Z" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 18.75V22.5" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M18.75 12C18.75 13.7902 18.0388 15.5071 16.773 16.773C15.5071 18.0388 13.7902 18.75 12 18.75C10.2098 18.75 8.4929 18.0388 7.22703 16.773C5.96116 15.5071 5.25 13.7902 5.25 12" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                  <defs>
                    <clipPath id="clip0_909_6015">
                      <rect width="24" height="24" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainInput;
