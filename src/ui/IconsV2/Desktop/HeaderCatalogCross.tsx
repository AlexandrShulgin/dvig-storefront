import React from 'react'

const HeaderCatalogCross = ({ color = "#161C19", size = 22 }: { color?: string, size?: number }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M17 5L10.9996 11.0004M10.9996 11.0004L5.00081 16.9992M10.9996 11.0004L16.9992 17M10.9996 11.0004L5 5.00085"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default HeaderCatalogCross
