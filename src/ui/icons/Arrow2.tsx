import React from 'react'

const Arrow2 = ({ width = 13, height = 8, color = "#0B1F3A", className }: { width?: number, height?: number, color?: string, className?: string }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 13 8" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M12 0.75L6.375 6.375L0.75 0.75" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default Arrow2