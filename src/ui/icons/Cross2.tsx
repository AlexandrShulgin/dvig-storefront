import React from 'react'

const Cross2 = ({ width = 11, height = 11, color = '#99A1AC', strokeWidth = 1.3 }: { width?: number, height?: number, color?: string, strokeWidth?: number }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.6499 0.649902L0.649902 9.6499M0.649902 0.649902L9.6499 9.6499" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default Cross2