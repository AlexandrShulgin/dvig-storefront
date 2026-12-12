import React from 'react'

interface SortArrowsProps {
  className?: string
  width?: number
  height?: number
  color?: string
}

const SortArrows: React.FC<SortArrowsProps> = ({
  width = 16,
  height = 16,
  color = '#161C19',
  className
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M4.66667 2.66667V13.3333"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3333 12.6667V2.66667"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66667 4.66665C6.66667 4.66665 5.19369 2.66667 4.66665 2.66667C4.13961 2.66666 2.66667 4.66667 2.66667 4.66667"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 11.3333C13.3333 11.3333 11.8603 13.3333 11.3333 13.3333C10.8063 13.3333 9.33333 11.3333 9.33333 11.3333"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default SortArrows
