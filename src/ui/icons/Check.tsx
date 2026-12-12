import React from 'react'

interface CheckProps {
  width?: number
  height?: number
  color?: string
}

const Check = ({ width = 12, height = 9, color = 'white' }: CheckProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 12 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1 4.5L4.5 8L11 1"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default Check
