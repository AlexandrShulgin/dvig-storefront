import React from 'react'

const Mitsubishi = ({ color = "#111827" }: { color?: string }) => {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 22.38H0L4 15.46H12L8 22.38ZM16 22.38H24L20 15.46H12L16 22.38ZM16 8.54L12 1.62L8 8.54L12 15.46L16 8.54Z" fill={color} />
    </svg>
  )
}

export default Mitsubishi
