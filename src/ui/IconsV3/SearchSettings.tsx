import React from 'react'

interface SearchSettingsProps {
  width?: number
  height?: number
  className?: string
  color?: string
}

const SearchSettings: React.FC<SearchSettingsProps> = ({ width = 22, height = 22, className, color = '#161C19' }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M2.75 6.41667H5.5" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.75 15.5833H8.25" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 15.5833H19.25" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.75 6.41667H19.25" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 6.41667C5.5 5.56245 5.5 5.13534 5.63955 4.79842C5.82563 4.3492 6.18253 3.9923 6.63174 3.80622C6.96867 3.66667 7.39578 3.66667 8.25 3.66667C9.10422 3.66667 9.53132 3.66667 9.86828 3.80622C10.3175 3.9923 10.6744 4.3492 10.8605 4.79842C11 5.13534 11 5.56245 11 6.41667C11 7.2709 11 7.69801 10.8605 8.03493C10.6744 8.48414 10.3175 8.84104 9.86828 9.02712C9.53132 9.16667 9.10422 9.16667 8.25 9.16667C7.39578 9.16667 6.96867 9.16667 6.63174 9.02712C6.18253 8.84104 5.82563 8.48414 5.63955 8.03493C5.5 7.69801 5.5 7.2709 5.5 6.41667Z" stroke={color} strokeWidth="1.75" />
      <path d="M11 15.5833C11 14.7291 11 14.302 11.1395 13.965C11.3256 13.5159 11.6826 13.1589 12.1317 12.9728C12.4687 12.8333 12.8958 12.8333 13.75 12.8333C14.6042 12.8333 15.0313 12.8333 15.3683 12.9728C15.8175 13.1589 16.1744 13.5159 16.3605 13.965C16.5 14.302 16.5 14.7291 16.3605 17.2016C16.1744 17.6508 15.8175 18.0077 15.3683 18.1938C15.0313 18.3333 14.6042 18.3333 13.75 18.3333C12.8958 18.3333 12.4687 18.3333 12.1317 18.1938C11.6826 18.0077 11.3256 17.6508 11.1395 17.2016C11 16.8646 11 16.4376 11 15.5833Z" stroke={color} strokeWidth="1.75" />
    </svg>
  )
}

export default SearchSettings
