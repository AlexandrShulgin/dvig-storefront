import React from 'react';
import styles from './SwipeIndicator.module.css';

interface SwipeIndicatorProps {
  side: 'left' | 'right';
  onClick: () => void;
  mirror?: boolean;
}

const SwipeIndicator: React.FC<SwipeIndicatorProps> = ({ side, onClick, mirror }) => {
  return (
    <button 
      className={`${styles.container} ${side === 'left' ? styles.leftSide : styles.rightSide} swipe-indicator`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <div className={styles.circle}>
        <svg 
          width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"
          style={{ transform: mirror ? 'scaleX(-1)' : 'none' }}
        >
          <path d="M7.53407 3.88756L3.80069 7.20611C3.10276 7.8265 2.75379 8.13669 2.62518 8.50297C2.51225 8.82463 2.51225 9.17516 2.62518 9.49682C2.75379 9.8631 3.10276 10.1733 3.80069 10.7937L7.53407 14.1122C7.85079 14.3938 8.00915 14.5345 8.14366 14.5396C8.26051 14.5439 8.37272 14.4936 8.44708 14.4033C8.53268 14.2994 8.53268 14.0876 8.53268 13.6638V11.5713C10.3537 11.5713 12.2772 12.1562 13.6816 13.1945C14.4128 13.735 14.7784 14.0053 14.9176 13.9946C15.0534 13.9842 15.1395 13.9312 15.2099 13.8147C15.2822 13.6952 15.2184 13.3218 15.0908 12.5749C14.262 7.72532 10.9245 6.42847 8.53268 6.42847V4.336C8.53268 3.91224 8.53268 3.70036 8.44708 3.59648C8.37272 3.50624 8.26051 3.45585 8.14366 3.46022C8.00915 3.46526 7.85079 3.60602 7.53407 3.88756Z" fill="#111827" />
        </svg>
      </div>
    </button>
  );
};

export default SwipeIndicator;
