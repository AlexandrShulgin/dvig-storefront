import React from 'react'

interface CityArrowProps {
  width?: number
  height?: number
  className?: string
  color?: string
}

const CityArrow: React.FC<CityArrowProps> = ({ width = 10, height = 10, className, color = '#161C19' }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.69487 3.30866C1.75219 3.12182 1.88725 3 2.03704 3H7.96294C8.11277 3 8.24778 3.12182 8.30511 3.30866C8.36245 3.49549 8.33079 3.71056 8.22487 3.85356L5.26191 7.85355C5.11727 8.04882 4.88275 8.04882 4.73811 7.85355L1.77515 3.85356C1.66923 3.71056 1.63754 3.49549 1.69487 3.30866Z"
        fill={color}
      />
    </svg>
  )
}

export default CityArrow
