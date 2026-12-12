import React from 'react'

interface MenuLinesProps {
  width?: number
  height?: number
  className?: string
  color?: string
}

const MenuLines: React.FC<MenuLinesProps> = ({ width = 28, height = 28, className, color = '#161C19' }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M23.3333 8.16667L4.66668 8.16667" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M23.3333 14L4.66668 14" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M23.3333 19.8333L4.66668 19.8333" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  )
}

export default MenuLines
