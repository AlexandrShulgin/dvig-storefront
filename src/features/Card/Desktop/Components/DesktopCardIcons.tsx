import React from 'react';

export const DesktopCardHeartIcon: React.FC<{ active?: boolean; size?: number; color?: string }> = ({
  active = false,
  size = 18,
  color = 'currentColor'
}) => {
  if (active) {
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M7.80802 14.9759C5.69206 13.3936 1.5 9.77625 1.5 6.52097C1.5 4.36936 3.07894 2.62513 5.25 2.62513C6.375 2.62513 7.5 3.00013 9 4.50013C10.5 3.00013 11.625 2.62513 12.75 2.62513C14.921 2.62513 16.5 4.36936 16.5 6.52097C16.5 9.77625 12.3079 13.3936 10.192 14.9759C9.47992 15.5083 8.52007 15.5083 7.80802 14.9759Z"
          fill="#FF3B30"
          stroke="#FF3B30"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M7.80802 14.9759C5.69206 13.3936 1.5 9.77625 1.5 6.52097C1.5 4.36936 3.07894 2.62513 5.25 2.62513C6.375 2.62513 7.5 3.00013 9 4.50013C10.5 3.00013 11.625 2.62513 12.75 2.62513C14.921 2.62513 16.5 4.36936 16.5 6.52097C16.5 9.77625 12.3079 13.3936 10.192 14.9759C9.47992 15.5083 8.52007 15.5083 7.80802 14.9759Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const DesktopCardShareIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = 'currentColor'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M15 9.75V14.25C15 15.0784 14.3284 15.75 13.5 15.75H4.5C3.67157 15.75 3 15.0784 3 14.25V9.75"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 11.25V2.25M11.625 4.875L9 2.25L6.375 4.875"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardReturnBoxIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#5E686C'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12.375 10.125L14.625 12.375L12.375 14.625"
      stroke={color}
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.375 12.375H14.625"
      stroke={color}
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.625 7.875L3.375 5.625L5.625 3.375"
      stroke={color}
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.625 5.625H3.375"
      stroke={color}
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardChevronRightIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = '#5E686C'
}) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6 4L10 8L6 12"
      stroke={color}
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardVerifiedBadgeIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.97828 11.0217C2.47516 10.5186 2.80875 9.46148 2.55281 8.84242C2.28703 8.20312 1.3125 7.68359 1.3125 7C1.3125 6.31641 2.28703 5.79688 2.55281 5.15758C2.80875 4.53906 2.47516 3.48141 2.97828 2.97828C3.48141 2.47516 4.53906 2.80875 5.15758 2.55281C5.79961 2.28703 6.31641 1.3125 7 1.3125C7.68359 1.3125 8.20312 2.28703 8.84242 2.55281C9.46148 2.80875 10.5186 2.47516 11.0217 2.97828C11.5248 3.48141 11.1913 4.53852 11.4472 5.15758C11.713 5.79961 12.6875 6.31641 12.6875 7C12.6875 7.68359 11.713 8.20312 11.4472 8.84242C11.1913 9.46148 11.5248 10.5186 11.0217 11.0217C10.5186 11.5248 9.46148 11.1913 8.84242 11.4472C8.20312 11.713 7.68359 12.6875 7 12.6875C6.31641 12.6875 5.79688 11.713 5.15758 11.4472C4.53906 11.1913 3.48141 11.5248 2.97828 11.0217Z"
      fill="#161C19"
      stroke="#161C19"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.8125 7.4375L6.125 8.75L9.1875 5.6875"
      stroke="white"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardPhoneIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6.86887 4.28413L6.56688 3.60464C6.36942 3.16037 6.27069 2.93821 6.12304 2.76821C5.93799 2.55516 5.69678 2.39841 5.42694 2.31584C5.21162 2.24996 4.96853 2.24995 4.48234 2.24995C3.77111 2.24995 3.4155 2.24995 3.11698 2.38667C2.76533 2.54772 2.44776 2.89742 2.32123 3.26291C2.21381 3.57317 2.24459 3.89203 2.30612 4.52973C2.96111 11.3176 6.68255 15.039 13.4704 15.6941C14.1081 15.7556 14.427 15.7863 14.7372 15.6789C15.1027 15.5524 15.4524 15.2348 15.6135 14.8832C15.7502 14.5847 15.7502 14.229 15.7502 13.5178C15.7502 13.0316 15.7501 12.7885 15.6843 12.5732C15.6017 12.3034 15.445 12.0622 15.2319 11.8771C15.062 11.7295 14.8398 11.6307 14.3955 11.4332L13.716 11.1313C13.2349 10.9174 12.9943 10.8105 12.7498 10.7873C12.5158 10.765 12.28 10.7978 12.061 10.8831C11.8322 10.9722 11.6299 11.1407 11.2254 11.4778C10.8228 11.8133 10.6215 11.9811 10.3755 12.071C10.1574 12.1507 9.8691 12.1802 9.63945 12.1463C9.38032 12.1082 9.18195 12.0021 8.78512 11.7901C7.55062 11.1303 6.86983 10.4495 6.21008 9.21503C5.99804 8.8182 5.89202 8.61983 5.85383 8.3607C5.81999 8.13105 5.84949 7.84275 5.92916 7.62465C6.01902 7.37866 6.18679 7.17735 6.52232 6.7747C6.8594 6.37021 7.02794 6.16797 7.11704 5.93914C7.20232 5.72016 7.23515 5.48426 7.21289 5.25032C7.18964 5.00585 7.08271 4.76528 6.86887 4.28413Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

export const DesktopCardInfoIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16.5 8.99992C16.5 13.1421 13.1421 16.4999 9 16.4999C4.85786 16.4999 1.5 13.1421 1.5 8.99992C1.5 4.85779 4.85786 1.49992 9 1.49992C13.1421 1.49992 16.5 4.85779 16.5 8.99992Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 11.9999V8.99992"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.90625 6.18746H9M8.8125 6.18746C8.8125 6.0839 8.89643 5.99996 9 5.99996C9.10357 5.99996 9.1875 6.0839 9.1875 6.18746C9.1875 6.29101 9.10357 6.37496 9 6.37496C8.89643 6.37496 8.8125 6.29101 8.8125 6.18746Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardStarIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 14,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7 1.3125L8.58594 4.92188L12.4688 5.25L9.51562 7.76562L10.4453 11.5938L7 9.51562L3.55469 11.5938L4.48438 7.76562L1.53125 5.25L5.41406 4.92188L7 1.3125Z"
      fill={color}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardAirplaneIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF'
}) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.0168 3.03307C2.75683 2.9236 2.45636 2.98405 2.25894 3.18555C2.06153 3.38704 2.00722 3.68868 2.12197 3.94636L4.95689 10.3125H11.9167C12.2963 10.3125 12.6042 10.6203 12.6042 11C12.6042 11.3797 12.2963 11.6875 11.9167 11.6875H4.95691L2.12197 18.0537C2.00722 18.3113 2.06153 18.613 2.25894 18.8145C2.45636 19.016 2.75683 19.0765 3.0168 18.9669L20.4335 11.6337C20.6884 11.5264 20.8542 11.2767 20.8542 11C20.8542 10.7234 20.6884 10.4737 20.4335 10.3664L3.0168 3.03307Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill={color}
    />
  </svg>
);

export const DesktopCardDvigWordmarkIcon: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <svg width="37" height="6" viewBox="0 0 37 6" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.50566 0H6.01678L7.80426 4.59574H8.52244V6H6.92648V5.61702H1.59596V6H0V4.59574H0.718183L2.50566 0ZM3.67144 1.05319H4.851L6.22885 4.59574H2.29359L3.67144 1.05319Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill={color}
    />
    <path
      d="M11.1074 0H15.506C17.0389 0 17.3636 0.90389 17.3636 1.50713C17.3636 2.11037 17.0389 2.41296 16.6295 2.64894C17.2213 2.84859 17.7147 3.34413 17.7147 4.08411C17.7147 4.82409 17.2213 5.80851 15.5849 5.80851H11.1074V0ZM12.5757 1.05319H15.1292C15.3451 1.05319 15.5521 1.12044 15.7048 1.24014C15.8574 1.35985 15.9432 1.5222 15.9432 1.69149C15.9432 1.86078 15.8574 2.02313 15.7048 2.14283C15.5521 2.26254 15.3451 2.32979 15.1292 2.32979H14.0121L13.1822 3.31915H15.225C15.4874 3.31915 15.7391 3.3948 15.9247 3.52947C16.1103 3.66414 16.2145 3.84679 16.2145 4.03723C16.2145 4.22768 16.1103 4.41033 15.9247 4.545C15.7391 4.67966 15.4874 4.75532 15.225 4.75532H12.5757V1.05319Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill={color}
    />
    <path
      d="M20.8115 0H22.2798V3.79787L25.8867 0H27.355V5.80851H25.8867V2.01064L22.2798 5.80851H20.8115V0Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill={color}
    />
    <path
      d="M30.7383 0H36.4837V1.08511H32.2066V5.80851H30.7383V0Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill={color}
    />
  </svg>
);

export const DesktopCardArrowRightSmall: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M8.25 5.5L13.75 11L8.25 16.5"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardArrowLeftSmall: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M13.75 5.5L8.25 11L13.75 16.5"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardWhiteChevronLeft: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M15 18L9 12L15 6"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardWhiteChevronRight: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9 18L15 12L9 6"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardCartArrowRightIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FFFFFF'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.25 9H15.75M9.375 15.375L15.75 9L9.375 2.625"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardMinusIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M15.7442 9H2.24414"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardPlusIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#161C19'
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M8.99415 3.00009V15.0001M14.9941 9.00007H2.99416"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DesktopCardCloseToastIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF'
}) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16.5 5.5L5.50074 16.4993M16.4993 16.5L5.5 5.50078"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
