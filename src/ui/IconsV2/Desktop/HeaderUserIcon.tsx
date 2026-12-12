import React from 'react'

const HeaderUserIcon = ({ color = "#161C1A", size = 20 }: { color?: string; size?: number }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M13.3333 5.83333C13.3333 7.67428 11.8409 9.16667 9.99996 9.16667C8.15901 9.16667 6.66663 7.67428 6.66663 5.83333C6.66663 3.99238 8.15901 2.5 9.99996 2.5C11.8409 2.5 13.3333 3.99238 13.3333 5.83333Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M10 11.6667C5.83337 11.6667 3.33337 13.75 3.33337 15.8333C3.33337 16.7538 4.07957 17.5 5.00004 17.5H15C15.9205 17.5 16.6667 16.7538 16.6667 15.8333C16.6667 13.75 14.1667 11.6667 10 11.6667Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
    </svg>
  )
}

export default HeaderUserIcon
