import React from 'react'

interface RedMinusIconProps {
  width?: number
  height?: number
  className?: string
}

const RedMinusIcon: React.FC<RedMinusIconProps> = ({
  width = 12,
  height = 12,
  className,
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="5" cy="6.5" r="5.75" fill="#FF3B30" stroke="white" strokeWidth="1.5" />
      <path
        d="M7.66536 6.5H2.33203"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default RedMinusIcon
