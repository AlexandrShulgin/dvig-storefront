import React from 'react'

const HeaderFilterIcon = ({ color = "#667085", size = 20 }: { color?: string; size?: number }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2.5 5.83333H10.8333M14.1667 5.83333H17.5M10.8333 4.16667V7.5M17.5 14.1667H9.16667M5.83333 14.1667H2.5M9.16667 12.5V15.8333" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default HeaderFilterIcon
