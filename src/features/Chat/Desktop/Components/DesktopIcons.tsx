import React from 'react';

export const DesktopPinIcon: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 18,
  color = '#161C19',
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M2.25 15.75L6 12"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.94387 14.1536C7.13637 13.5161 4.48383 10.8636 3.8464 8.05613C3.74549 7.61168 3.69504 7.3895 3.84121 7.02898C3.98737 6.66847 4.16593 6.55691 4.52303 6.33382C5.33029 5.82949 6.2044 5.66916 7.11157 5.7494C8.38447 5.86199 9.02092 5.91828 9.3384 5.75286C9.65595 5.58743 9.87165 5.20063 10.3032 4.42702L10.8498 3.44703C11.2099 2.80146 11.3899 2.47868 11.8135 2.32652C12.237 2.17435 12.4918 2.26649 13.0016 2.45078C14.1937 2.88177 15.1182 3.80629 15.5492 4.99837C15.7335 5.50813 15.8257 5.76301 15.6735 6.18653C15.5213 6.61005 15.1985 6.7901 14.5529 7.15019L13.5504 7.7094C12.7782 8.14005 12.3922 8.35545 12.2268 8.676C12.0614 8.99663 12.1215 9.6192 12.2416 10.8644C12.3299 11.7801 12.1777 12.66 11.6666 13.4773C11.4433 13.8344 11.3316 14.0129 10.9712 14.1589C10.6108 14.305 10.3885 14.2545 9.94387 14.1536Z"
      fill={color}
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopUnpinIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className,
}) => (
  <img
    src="/images/chat/pin(1).png"
    alt="Открепить"
    width={size}
    height={size}
    className={className}
    style={{ display: 'block', objectFit: 'contain' }}
  />
);

export const DesktopDeleteIcon: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 18,
  color = '#161C19',
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M14.625 4.125L14.1602 11.6438C14.0414 13.5648 13.9821 14.5253 13.5006 15.2159C13.2625 15.5573 12.956 15.8455 12.6005 16.062C11.8816 16.5 10.9192 16.5 8.99452 16.5C7.06734 16.5 6.10372 16.5 5.38429 16.0612C5.0286 15.8443 4.722 15.5556 4.48401 15.2136C4.00266 14.5219 3.94459 13.5601 3.82846 11.6364L3.375 4.125"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M2.25 4.125H15.75M12.0418 4.125L11.5298 3.0688C11.1897 2.3672 11.0196 2.01639 10.7263 1.79761C10.6612 1.74908 10.5923 1.7059 10.5203 1.66852C10.1954 1.5 9.80558 1.5 9.02588 1.5C8.2266 1.5 7.827 1.5 7.49676 1.67559C7.42357 1.71451 7.35373 1.75943 7.28797 1.80988C6.99123 2.03753 6.82547 2.40116 6.49396 3.12844L6.03969 4.125"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M4.09082 4.09082H13.909V12.3636C13.909 14.5727 12.1181 16.3635 9.909 16.3635H8.09082C5.88168 16.3635 4.09082 14.5727 4.09082 12.3635V4.09082Z"
      fill={color}
    />
    <path
      d="M7.12598 12.375V7.875"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M10.874 12.375V7.875"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);

export const DesktopReplyIcon: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 18,
  color = '#161C19',
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M15.8251 13.9725C14.6677 12.7399 11.6295 10.125 7.31234 10.125V13.5L1.68734 7.875L7.31234 2.25V5.625C11.0248 5.625 15.7843 9.17227 16.3123 13.7489C16.3196 13.8082 16.3079 13.8682 16.2788 13.9204C16.2497 13.9725 16.2048 14.0141 16.1505 14.039C16.0962 14.0639 16.0354 14.0708 15.9769 14.0589C15.9184 14.047 15.8652 14.0167 15.8251 13.9725Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCopyIcon: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 18,
  color = '#161C19',
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M11.8125 11.8125H15.1875V2.8125H6.1875V6.1875"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.8125 6.1875H11.8125V15.1875H2.8125V6.1875Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopOrderBoxIcon: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 18,
  color = '#161C19',
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M1.875 10.125V4.875H16.125V10.125C16.125 12.9534 16.125 14.3677 15.2463 15.2463C14.3677 16.125 12.9534 16.125 10.125 16.125H7.875C5.04657 16.125 3.63236 16.125 2.75368 15.2463C1.875 14.3677 1.875 12.9534 1.875 10.125Z"
      fill={color}
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.875 4.875L2.325 4.275L2.32502 4.27497C3.20829 3.09728 3.64993 2.50843 4.28336 2.19172C4.9168 1.875 5.65286 1.875 7.125 1.875H10.875C12.3471 1.875 13.0832 1.875 13.7167 2.19172C14.35 2.50844 14.7917 3.09729 15.675 4.275L16.125 4.875"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.5 13.5H8.25M4.5 11.25H6.75"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopReviewStarIcon: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 18,
  color = '#161C19',
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M9 1.6875L11.0391 6.32812L16.0312 6.75L12.2344 9.98438L13.4297 14.9062L9 12.2344L4.57031 14.9062L5.76562 9.98438L1.96875 6.75L6.96094 6.32812L9 1.6875Z"
      fill={color}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
