import React from 'react'

export interface CancelCircleIconProps {
  size?: number
  className?: string
}

export const CancelCircleIcon: React.FC<CancelCircleIconProps> = ({ size = 20, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M18.3334 10C18.3334 5.39762 14.6024 1.66667 10.0001 1.66667C5.39771 1.66667 1.66675 5.39762 1.66675 10C1.66675 14.6023 5.39771 18.3333 10.0001 18.3333C14.6024 18.3333 18.3334 14.6023 18.3334 10Z"
      fill="#7A8580"
      stroke="#7A8580"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.4995 12.5L7.5 7.5M7.50053 12.5L12.5 7.5"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default CancelCircleIcon

