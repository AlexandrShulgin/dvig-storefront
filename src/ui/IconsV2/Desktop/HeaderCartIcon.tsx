import React from 'react'

const HeaderCartIcon = ({ color = "#161C1A", size = 20 }: { color?: string; size?: number }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2.08337 7.08334H17.9167L16.9464 12.9053C16.6138 14.9008 16.4475 15.8984 15.7481 16.4909C15.0488 17.0833 14.0374 17.0833 12.0144 17.0833H7.98567C5.96275 17.0833 4.95128 17.0833 4.25192 16.4909C3.55256 15.8984 3.38627 14.9008 3.05371 12.9053L2.08337 7.08334Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M10 10.4167V13.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M13.3334 10.4167V13.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M6.66663 10.4167V13.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M18.75 7.08334H1.25" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M15 7.08333L12.5 2.91667" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M5 7.08333L7.5 2.91667" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
    </svg>
  )
}

export default HeaderCartIcon
