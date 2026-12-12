import React from 'react';
import styles from './BlobTail.module.css';

interface BlobTailProps {
  position?: 'left' | 'right';
  color?: string;
  className?: string;
}

export const BlobTail: React.FC<BlobTailProps> = ({
  position = 'left',
  color = '#D9FDD3',
  className = ''
}) => {
  return (
    <svg
      width="25"
      height="14"
      viewBox="0 0 25 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${styles.tail} ${position === 'right' ? styles.right : styles.left} ${className}`}
    >
      <path
        d="M14.7983 0C17.2034 4.71701 20.6537 9.09429 25 12.8399C19.5091 14.508 13.3601 14.4376 7.60324 12.2346C4.69781 11.1228 2.14494 9.56443 3.89256e-07 7.68309C5.71575 6.54064 10.8646 3.8242 14.7983 0Z"
        fill={color}
      />
    </svg>
  );
};

export default BlobTail;
