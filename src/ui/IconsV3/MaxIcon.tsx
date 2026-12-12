import React from 'react'

interface MaxIconProps {
  width?: number
  height?: number
  className?: string
}

const MaxIcon: React.FC<MaxIconProps> = ({ width = 28, height = 28, className }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="28" height="28" rx="10" fill="url(#paint0_linear_916_670)" />
      <rect width="28" height="28" rx="10" fill="url(#paint1_radial_916_670)" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.1755 22.12C12.5726 22.12 11.8277 21.885 10.5329 20.9449C9.71389 22.0025 7.12039 22.829 7.00728 21.4149C7.00728 20.3534 6.77328 19.4565 6.50807 18.4772C6.19218 17.2708 5.83337 15.9273 5.83337 13.9805C5.83337 9.3311 9.632 5.83325 14.1326 5.83325C18.6371 5.83325 22.1667 9.50345 22.1667 14.0236C22.1818 18.4739 18.6065 22.0962 14.1755 22.12ZM14.2418 9.85205C12.05 9.73847 10.3418 11.2622 9.9635 13.6515C9.65149 15.6296 10.2053 18.0385 10.6772 18.1638C10.9034 18.2187 11.4728 17.7565 11.8277 17.4C12.4146 17.8072 13.0979 18.0518 13.8089 18.109C16.08 18.2187 18.0206 16.4822 18.173 14.2038C18.2618 11.9205 16.5132 9.98664 14.2418 9.85597V9.85205Z"
        fill="white"
      />
      <defs>
        <linearGradient id="paint0_linear_916_670" x1="3.29972" y1="21.295" x2="28" y2="14" gradientUnits="userSpaceOnUse">
          <stop stopColor="#44CCFF" />
          <stop offset="0.662" stopColor="#5533EE" />
          <stop offset="1" stopColor="#9933DD" />
        </linearGradient>
        <radialGradient
          id="paint1_radial_916_670"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(-0.666142 -12.2972) rotate(51.356) scale(33.9785 14)"
        >
          <stop stopColor="#0000FF" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

export default MaxIcon
