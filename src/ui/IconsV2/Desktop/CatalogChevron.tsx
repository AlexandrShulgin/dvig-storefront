import React from 'react'

interface CatalogChevronProps {
  color?: string
  rotation?: "up" | "down"
  className?: string
  width?: number
  height?: number
  style?: React.CSSProperties
}

const CatalogChevron: React.FC<CatalogChevronProps> = ({
  color = "currentColor",
  rotation,
  className,
  width = 18,
  height = 18,
  style
}) => {
  const rotationTransform = rotation === "up" ? "rotate(180deg)" : rotation === "down" ? "rotate(0deg)" : undefined

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        transform: rotationTransform,
        transition: "transform 0.2s ease",
        ...style
      }}
    >
      <path
        d="M4.5 6.75L9 11.25L13.5 6.75"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default CatalogChevron
