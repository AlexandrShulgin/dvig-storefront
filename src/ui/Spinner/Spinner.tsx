import React from 'react';
import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: number;
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 40, className = '' }) => {
  return (
    <div
      className={`${styles.spinner} ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    />
  );
};

export default Spinner;
