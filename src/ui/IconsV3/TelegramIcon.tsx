import React from 'react'

interface TelegramIconProps {
  width?: number
  height?: number
  className?: string
}

const TelegramIcon: React.FC<TelegramIconProps> = ({ width = 28, height = 28, className }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="28" height="28" rx="10" fill="url(#paint0_linear_916_664)" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.89157 13.591C11.0239 11.8128 13.7794 10.6405 15.1581 10.0742C19.0947 8.45704 19.9126 8.17612 20.4458 8.16685C20.5631 8.16481 20.8252 8.19351 20.9951 8.32962C21.1385 8.44454 21.1779 8.59979 21.1968 8.70875C21.2157 8.81772 21.2392 9.06594 21.2205 9.25989C21.0072 11.4736 20.0842 16.8458 19.6146 19.3252C19.4159 20.3743 19.0246 20.7261 18.6458 20.7605C17.8227 20.8353 17.1976 20.2232 16.4003 19.707C15.1527 18.8993 14.4479 18.3965 13.2369 17.6083C11.8374 16.6975 12.7446 16.1968 13.5422 15.3787C13.751 15.1645 17.3779 11.9063 17.4481 11.6108C17.4568 11.5738 17.465 11.436 17.3821 11.3632C17.2992 11.2905 17.1769 11.3154 17.0886 11.3351C16.9635 11.3632 14.9705 12.6643 11.1095 15.2383C10.5438 15.622 10.0314 15.8089 9.5723 15.7991C9.06618 15.7883 8.0926 15.5165 7.36885 15.2841C6.48114 14.9991 5.77561 14.8485 5.83704 14.3644C5.86904 14.1123 6.22055 13.8545 6.89157 13.591Z"
        fill="white"
      />
      <defs>
        <linearGradient id="paint0_linear_916_664" x1="1400" y1="0" x2="1400" y2="2779.23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2AABEE" />
          <stop offset="1" stopColor="#229ED9" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default TelegramIcon
