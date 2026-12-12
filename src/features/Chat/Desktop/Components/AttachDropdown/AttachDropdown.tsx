import React from 'react';
import styles from './AttachDropdown.module.css';

interface AttachDropdownProps {
  onClose: () => void;
  onSelectFile?: (file: File) => void;
  onSelectFiles?: (files: File[]) => void;
  isMobile?: boolean;
  style?: React.CSSProperties;
}

const AttachDropdown: React.FC<AttachDropdownProps> = ({ onClose, onSelectFile, onSelectFiles, isMobile, style }) => {
  const triggerFileInput = (options: {
    accept?: string;
    capture?: 'environment' | 'user';
    multiple?: boolean;
  }) => {
    const input = document.createElement('input');
    input.type = 'file';
    if (options.accept) {
      input.accept = options.accept;
    }
    if (options.capture) {
      input.setAttribute('capture', options.capture);
    }
    if (options.multiple) {
      input.multiple = true;
    }

    input.style.position = 'fixed';
    input.style.top = '-10000px';
    input.style.left = '-10000px';
    input.style.opacity = '0';
    input.style.pointerEvents = 'none';
    document.body.appendChild(input);

    const cleanup = () => {
      setTimeout(() => {
        try {
          if (document.body.contains(input)) {
            document.body.removeChild(input);
          }
        } catch (_) {}
      }, 1000);
    };

    input.onchange = () => {
      const files = Array.from(input.files ?? []);
      if (files.length > 0) {
        if (onSelectFiles) {
          onSelectFiles(files);
        } else if (onSelectFile) {
          files.forEach((file) => onSelectFile(file));
        }
      }
      cleanup();
    };

    input.oncancel = () => {
      cleanup();
    };

    input.click();
    onClose();
  };

  const handleItemClick = (type: string) => {
    if (type === 'camera') {
      triggerFileInput({
        accept: 'image/*',
        capture: 'environment',
      });
      return;
    }

    if (type === 'photo') {
      triggerFileInput({
        accept: 'image/*',
        multiple: true,
      });
      return;
    }

    if (type === 'video') {
      triggerFileInput({
        accept: 'video/*',
        multiple: true,
      });
      return;
    }

    if (type === 'file') {
      triggerFileInput({
        multiple: true,
      });
      return;
    }

    onClose();
  };

  return (
    <div
      className={`${styles.overlay} ${isMobile ? styles.overlayMobile : ''}`}
      onClick={onClose}
    >
      <div
        className={`${styles.container} ${isMobile ? styles.containerMobile : ''}`}
        style={style}
        onClick={(e) => e.stopPropagation()}
      >
        {isMobile && <div className={styles.handle} />}

        <div className={styles.itemsList}>
          {isMobile ? (
            <>
              <button
                type="button"
                className={styles.item}
                onClick={() => handleItemClick('photo')}
              >
                <div className={styles.icon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_1017_45854)">
                      <path fillRule="evenodd" clipRule="evenodd" d="M2.03125 6.67969L1.875 7.07031V7.30469L0.234375 12.5391L0 13.3984V14.1797L0.078125 14.4141L0.3125 14.8828L0.78125 15.3516L1.25 15.5859L14.375 19.1016H15L15.3125 19.0234L15.7812 18.7891L16.25 18.3203L16.4062 18.0859L17.1875 15.6641V15.3516H4.53125L4.0625 15.1953L3.4375 14.8828L3.125 14.6484L2.8125 14.3359L2.42188 13.7891L2.26562 13.4766L2.03125 12.6953V6.67969ZM3.67188 1.67969L3.4375 2.07031L3.28125 2.77344V12.1484L3.4375 12.7734L3.67188 13.2422L4.14062 13.7109L4.53125 13.9453L5.07812 14.1016H18.2031L18.5156 14.0234L19.2188 13.6328L19.6875 13.0859L19.9219 12.4609V2.46094L19.8438 2.14844L19.6875 1.83594L19.5312 1.60156L19.1406 1.21094L18.9062 1.05469L18.3594 0.820312H4.92188L4.21875 1.13281L3.67188 1.67969ZM4.92188 2.77344L5 2.61719L5.15625 2.46094H18.0469L18.2812 2.69531L18.2031 8.71094L17.5781 8.00781V7.92969L15.4688 5.50781L15.2344 5.35156L14.6875 5.19531H14.375L14.0625 5.27344L13.75 5.42969L13.2031 5.97656L10.8594 8.78906L10.4688 9.33594L10.3125 9.41406L9.21875 8.32031L8.98438 8.16406L8.51562 8.00781H8.04688L7.5 8.24219L5 10.7422L4.92188 2.77344ZM7.03125 3.32031L6.5625 3.55469L6.40625 3.71094H6.32812L6.01562 4.10156L5.85938 4.49219L5.78125 4.88281L5.85938 5.42969L6.09375 5.89844L6.5625 6.36719L6.875 6.52344L7.1875 6.60156H7.73438L8.04688 6.52344L8.35938 6.36719L8.82812 5.89844L9.0625 5.42969L9.14062 5.03906L9.0625 4.49219L8.90625 4.10156L8.59375 3.71094H8.51562L8.35938 3.55469L7.89062 3.32031H7.03125Z" fill="#161C19" />
                    </g>
                    <defs>
                      <clipPath id="clip0_1017_45854">
                        <rect width="20" height="20" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <span className={styles.label}>Фото или видео</span>
              </button>

              <button
                type="button"
                className={styles.item}
                onClick={() => handleItemClick('camera')}
              >
                <div className={styles.icon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10.5823 2.91669H9.42032C8.82482 2.91669 8.52707 2.91669 8.26004 3.01002C8.09698 3.06701 7.94376 3.14901 7.80588 3.25308C7.5801 3.42349 7.41494 3.67122 7.08464 4.16669C6.91547 4.42045 6.6661 4.7945 6.56671 4.89895C6.32044 5.15775 5.99751 5.33057 5.64556 5.39193C5.50352 5.41669 5.35103 5.41669 5.04604 5.41669C4.22931 5.41669 3.82095 5.41669 3.48704 5.5112C2.65177 5.74765 1.99894 6.40048 1.76249 7.23576C1.66797 7.56966 1.66797 7.97803 1.66797 8.79477V12.0834C1.66797 14.4404 1.66797 15.6189 2.4002 16.3511C3.13244 17.0834 4.31095 17.0834 6.66797 17.0834H13.3347C15.6917 17.0834 16.8702 17.0834 17.6024 16.3511C18.3347 15.6189 18.3347 14.4404 18.3347 12.0834V8.79477C18.3347 7.97803 18.3347 7.56966 18.2402 7.23576C18.0037 6.40048 17.3508 5.74765 16.5156 5.5112C16.1817 5.41669 15.7733 5.41669 14.9566 5.41669C14.6516 5.41669 14.4991 5.41669 14.3571 5.39193C14.0051 5.33057 13.6822 5.15775 13.4359 4.89895C13.3365 4.79449 13.0872 4.42045 12.918 4.16669C12.5877 3.67122 12.4225 3.42349 12.1967 3.25308C12.0588 3.14901 11.9057 3.06701 11.7426 3.01002C11.4756 2.91669 11.1778 2.91669 10.5823 2.91669Z" fill="#161C19" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13.3347 10.8333C13.3347 12.6742 11.8422 14.1667 10.0013 14.1667C8.16035 14.1667 6.66797 12.6742 6.66797 10.8333C6.66797 8.99242 8.16035 7.5 10.0013 7.5C11.8422 7.5 13.3347 8.99242 13.3347 10.8333Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M15.9375 7.91665H15.8333M16.0417 7.91665C16.0417 8.0317 15.9484 8.12498 15.8333 8.12498C15.7182 8.12498 15.625 8.0317 15.625 7.91665C15.625 7.80159 15.7182 7.70831 15.8333 7.70831C15.9484 7.70831 16.0417 7.80159 16.0417 7.91665Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <span className={styles.label}>Камера</span>
              </button>

              <button
                type="button"
                className={styles.item}
                onClick={() => handleItemClick('file')}
              >
                <div className={styles.icon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16.6922 6.43281L12.3172 2.05781C12.2591 1.99979 12.1902 1.95378 12.1143 1.92241C12.0384 1.89105 11.9571 1.87494 11.875 1.875H4.375C4.04348 1.875 3.72554 2.0067 3.49112 2.24112C3.2567 2.47554 3.125 2.79348 3.125 3.125V16.875C3.125 17.2065 3.2567 17.5245 3.49112 17.7589C3.72554 17.9933 4.04348 18.125 4.375 18.125H15.625C15.9565 18.125 16.2745 17.9933 16.5089 17.7589C16.7433 17.5245 16.875 17.2065 16.875 16.875V6.875C16.8751 6.7929 16.859 6.71159 16.8276 6.63572C16.7962 6.55985 16.7502 6.4909 16.6922 6.43281ZM11.875 6.875V3.4375L15.3125 6.875H11.875Z" fill="#161C19" />
                  </svg>
                </div>
                <span className={styles.label}>Файл</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={styles.item}
                onClick={() => handleItemClick('photo')}
              >
                <div className={styles.icon}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M1.83 5.27L1.69 5.63L1.69 5.84L0.21 10.55L0 11.32L0 12.02L0.07 12.23L0.28 12.66L0.7 13.08L1.13 13.29L12.94 16.45L13.5 16.45L13.78 16.38L14.2 16.17L14.63 15.75L14.77 15.54L15.47 13.36L15.47 13.08L4.08 13.08L3.66 12.94L3.09 12.66L2.81 12.45L2.53 12.16L2.18 11.67L2.04 11.39L1.83 10.69L1.83 5.27ZM3.3 0.77L3.09 1.13L2.95 1.76L2.95 10.2L3.09 10.76L3.3 11.18L3.73 11.6L4.08 11.81L4.57 11.95L16.38 11.95L16.66 11.88L17.3 11.53L17.72 11.04L17.93 10.48L17.93 1.48L17.86 1.2L17.72 0.91L17.58 0.7L17.23 0.35L17.02 0.21L16.52 0L4.43 0L3.8 0.28L3.3 0.77ZM4.43 1.76L4.5 1.62L4.64 1.48L16.24 1.48L16.45 1.69L16.38 7.1L15.82 6.47L15.82 6.4L13.92 4.22L13.71 4.08L13.22 3.94L12.94 3.94L12.66 4.01L12.38 4.15L11.88 4.64L9.77 7.17L9.42 7.66L9.28 7.73L8.3 6.75L8.09 6.61L7.66 6.47L7.24 6.47L6.75 6.68L4.5 8.93L4.43 1.76ZM6.33 2.25L5.91 2.46L5.77 2.6L5.7 2.6L5.41 2.95L5.27 3.3L5.2 3.66L5.27 4.15L5.48 4.57L5.91 4.99L6.19 5.13L6.47 5.2L6.96 5.2L7.24 5.13L7.52 4.99L7.95 4.57L8.16 4.15L8.23 3.8L8.16 3.3L8.02 2.95L7.73 2.6L7.66 2.6L7.52 2.46L7.1 2.25L6.33 2.25Z" fill="#161C19" />
                  </svg>
                </div>
                <span className={styles.label}>Фото</span>
              </button>

              <button
                type="button"
                className={styles.item}
                onClick={() => handleItemClick('video')}
              >
                <div className={styles.icon}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M13.51 5.07L13.51 12.94C13.51 13.24 13.39 13.52 13.18 13.74C12.96 13.95 12.68 14.07 12.38 14.07L2.26 14.07C1.96 14.07 1.67 13.95 1.46 13.74C1.25 13.52 1.13 13.24 1.13 12.94L1.13 5.07C1.13 4.77 1.25 4.48 1.46 4.27C1.67 4.06 1.96 3.94 2.26 3.94L12.38 3.94C12.68 3.94 12.96 4.06 13.18 4.27C13.39 4.48 13.51 4.77 13.51 5.07ZM17.58 5.08C17.5 5.06 17.42 5.06 17.34 5.08C17.26 5.09 17.18 5.12 17.12 5.17L14.76 6.74C14.72 6.77 14.69 6.8 14.66 6.84C14.64 6.88 14.63 6.93 14.63 6.98L14.63 11.03C14.63 11.07 14.64 11.12 14.66 11.16C14.69 11.2 14.72 11.24 14.76 11.26L17.13 12.85C17.22 12.91 17.32 12.94 17.43 12.94C17.54 12.94 17.64 12.91 17.73 12.86C17.82 12.81 17.89 12.73 17.94 12.64C17.98 12.55 18.01 12.46 18.01 12.35L18.01 5.63C18.01 5.5 17.96 5.38 17.89 5.28C17.81 5.18 17.7 5.11 17.58 5.08Z" fill="#161C19" />
                  </svg>
                </div>
                <span className={styles.label}>Видео</span>
              </button>

              <button
                type="button"
                className={styles.item}
                onClick={() => handleItemClick('file')}
              >
                <div className={styles.icon}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15.02 5.79L11.08 1.85C11.03 1.8 10.97 1.76 10.9 1.73C10.83 1.7 10.76 1.69 10.69 1.69L3.94 1.69C3.64 1.69 3.35 1.81 3.14 2.02C2.93 2.23 2.81 2.52 2.81 2.82L2.81 15.19C2.81 15.49 2.93 15.77 3.14 15.99C3.35 16.2 3.64 16.32 3.94 16.32L14.06 16.32C14.36 16.32 14.64 16.2 14.86 15.99C15.07 15.77 15.19 15.49 15.19 15.19L15.19 6.19C15.19 6.12 15.17 6.04 15.14 5.97C15.11 5.91 15.07 5.84 15.02 5.79ZM10.69 6.19L10.69 3.1L13.78 6.19L10.69 6.19Z" fill="#161C19" />
                  </svg>
                </div>
                <span className={styles.label}>Файл</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttachDropdown;
