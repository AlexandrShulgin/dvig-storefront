import React from 'react'

const ChevronArrow = ({ color = '#111827', width = 16, height = 16 }: { color?: string, width?: number, height?: number }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 15L12 9L19 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default ChevronArrow
