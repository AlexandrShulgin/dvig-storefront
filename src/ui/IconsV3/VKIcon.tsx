import React from 'react'

interface VKIconProps {
  width?: number
  height?: number
  className?: string
}

const VKIcon: React.FC<VKIconProps> = ({ width = 28, height = 28, className }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="28" height="28" rx="10" fill="#0077FF" />
      <path
        d="M14.8126 19C9.40768 19 6.12848 15.243 6 9H8.73746C8.82279 13.586 10.9054 15.5293 12.5018 15.9289V9H15.1252V12.9577C16.6651 12.7867 18.2769 10.9866 18.8186 9H21.4007C20.9875 11.4428 19.2328 13.243 17.9931 13.9856C19.2338 14.586 21.2301 16.1575 22 19H19.1619C18.5626 17.0999 17.0946 15.6282 15.1261 15.4284V19H14.8126Z"
        fill="white"
      />
    </svg>
  )
}

export default VKIcon
