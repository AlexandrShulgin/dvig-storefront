import React from 'react'

interface GreenCheckIconProps {
  width?: number
  height?: number
  className?: string
}

const GreenCheckIcon: React.FC<GreenCheckIconProps> = ({
  width = 13,
  height = 13,
  className,
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 13 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="6.5" cy="6.5" r="5.75" fill="#34C759" stroke="white" strokeWidth="1.5" />
      <path
        d="M4.16797 6.83331L5.5013 8.16665L8.83464 4.83331"
        stroke="white"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default GreenCheckIcon
