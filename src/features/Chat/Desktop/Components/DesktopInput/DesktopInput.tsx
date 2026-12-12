import type { ChatMediaFile } from '@/app/api/chat';
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import styles from './DesktopInput.module.css';
import AttachDropdown from '../AttachDropdown/AttachDropdown';
import { useAuthStore } from '@/store/authStore';
import { useChatWsStore } from '@/store/chatWsStore';
import { validateChatFile } from '@/app/api/chat';

export interface DesktopInputProps {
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
  isElevated?: boolean;
}

const DesktopInput: React.FC<DesktopInputProps> = ({
  roomId,
  replyTo,
  setReplyTo,
  onSendMessage,
  onSendFile,
  onSendFiles,
  value,
  onChange,
  topSlot,
  isElevated,
}) => {
  const user = useAuthStore((state) => state.user);
  const isAuthorized = useAuthStore((state) => state.isAuthorized);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const isEffectiveAuthorized =
    isAuthorized ||
    (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.endsWith('.localhost') ||
        window.location.hostname === 'dvig.test'));

  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState(value ?? '');
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const [attachPos, setAttachPos] = useState<{ left: number; bottom: number } | null>(null);

  const handleToggleAttach = () => {
    if (!isAttachOpen && attachRef.current) {
      const rect = attachRef.current.getBoundingClientRect();
      setAttachPos({
        left: Math.max(16, rect.left),
        bottom: Math.max(16, window.innerHeight - rect.top + 10),
      });
    }
    setIsAttachOpen((prev) => !prev);
  };
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isMultiline, setIsMultiline] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isCancelledRef = useRef<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);
  const isStartingRef = useRef(false);
  const isSubmittingRef = useRef(false);

  const attachRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (value !== undefined) {
      setMessage(value);
    }
  }, [value]);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = 'auto';
    const scrollH = el.scrollHeight;
    const targetHeight = Math.min(Math.max(scrollH, 20), 188);
    el.style.height = `${targetHeight}px`;

    const isMulti = targetHeight > 24 || message.includes('\n');
    setIsMultiline(isMulti);
  }, [message]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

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
      if (roomId && roomId > 0) {
        useChatWsStore.getState().sendTypingStop(roomId);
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
    if (roomId && roomId > 0) {
      useChatWsStore.getState().sendTypingStop(roomId);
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

    if (roomId && roomId > 0) {
      useChatWsStore.getState().sendTypingStop(roomId);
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

    if (roomId && roomId > 0) {
      if (val.trim()) {
        useChatWsStore.getState().sendTypingStart(roomId);
      } else {
        useChatWsStore.getState().sendTypingStop(roomId);
      }
    }
  };

  const hasTextOrReply = Boolean(message.length > 0 || replyTo);

  return (
    <div
      className={styles.container}
      style={isElevated ? { zIndex: 10005 } : undefined}
    >
      {topSlot && <div className={styles.topSlotWrapper}>{topSlot}</div>}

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
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 5L5 15M5 5L15 15" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        );
      })()}

      {isRecording ? (
        <div className={styles.recordingPill}>
          <div className={styles.recordingTimerGroup}>
            <div className={styles.recordingDot} />
            <span className={styles.recordingTimer}>{formatTime(recordingTime)}</span>
          </div>

          <button
            type="button"
            className={styles.cancelRecordBtn}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              cancelRecording();
            }}
          >
            Отмена
          </button>

          <button
            type="button"
            className={styles.sendVoiceBtn}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              stopAndSendRecording();
            }}
            aria-label="Отправить голосовое сообщение"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14.44 5.5V11C14.44 12.9 12.9 14.44 11 14.44C9.1 14.44 7.56 12.9 7.56 11V5.5C7.56 3.6 9.1 2.06 11 2.06C12.9 2.06 14.44 3.6 14.44 5.5Z" stroke="#FFFFFF" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M11 17.19V20.63" stroke="#FFFFFF" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M17.19 11C17.18 12.64 16.53 14.21 15.37 15.38C14.21 16.54 12.64 17.19 11 17.19C9.36 17.19 7.78 16.54 6.62 15.38C5.46 14.21 4.81 12.64 4.81 11" stroke="#FFFFFF" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      ) : (
        <div className={`${styles.inputPill} ${isMultiline ? styles.inputPillMultiline : ''}`}>
          <div className={styles.attachWrapper} ref={attachRef}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={handleToggleAttach}
              aria-label="Прикрепить файл"
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19.39 10L11.13 18.26C9.25 20.14 6.2 20.14 4.32 18.26C2.44 16.38 2.44 13.33 4.32 11.45L12.58 3.19C13.84 1.94 15.87 1.94 17.12 3.19C18.37 4.44 18.37 6.47 17.12 7.73L9.18 15.67C8.55 16.29 7.54 16.29 6.91 15.67C6.29 15.04 6.29 14.03 6.91 13.4L13.88 6.43" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {isAttachOpen && mounted && createPortal(
              <AttachDropdown
                onClose={() => setIsAttachOpen(false)}
                onSelectFile={handleSendFileValidated}
                onSelectFiles={handleSendFilesValidated}
                isMobile={false}
                style={attachPos ? { position: 'fixed', left: attachPos.left, bottom: attachPos.bottom } : undefined}
              />,
              document.body
            )}
          </div>

          <div className={styles.textInputWrapper}>
            <textarea
              ref={textareaRef}
              value={message}
              onFocus={(e) => {
                if (!isEffectiveAuthorized) {
                  e.target.blur();
                  setAuthModalOpen(true);
                }
              }}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              placeholder={replyTo ? "Ответ на сообщение" : "Сообщение"}
              className={styles.textarea}
              rows={1}
            />
          </div>

          {hasTextOrReply ? (
            <button
              type="button"
              className={styles.sendButton}
              onClick={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              aria-label="Отправить сообщение"
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.01 3.03C2.75 2.92 2.45 2.98 2.26 3.19C2.06 3.39 2 3.69 2.12 3.95L4.95 10.31H11.91C12.29 10.31 12.6 10.62 12.6 11C12.6 11.38 12.29 11.69 11.91 11.69H4.95L2.12 18.05C2 18.31 2.06 18.61 2.26 18.82C2.45 19.02 2.75 19.08 3.01 18.97L20.43 11.63C20.69 11.53 20.85 11.28 20.85 11C20.85 10.72 20.69 10.47 20.43 10.37L3.01 3.03Z" fill="white" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              className={styles.iconButton}
              onClick={(e) => {
                e.preventDefault();
                startRecording();
              }}
              aria-label="Записать голосовое сообщение"
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14.44 5.5V11C14.44 12.9 12.9 14.44 11 14.44C9.1 14.44 7.56 12.9 7.56 11V5.5C7.56 3.6 9.1 2.06 11 2.06C12.9 2.06 14.44 3.6 14.44 5.5Z" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M11 17.19V20.63" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M17.19 11C17.18 12.64 16.53 14.21 15.37 15.38C14.21 16.54 12.64 17.19 11 17.19C9.36 17.19 7.78 16.54 6.62 15.38C5.46 14.21 4.81 12.64 4.81 11" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DesktopInput;
