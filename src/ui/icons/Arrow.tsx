import React from 'react'

type Rotation = 'up' | 'down' | 'left' | 'right'

interface ArrowProps {
  rotation?: Rotation
  width?: number
  height?: number
  color?: string
  style?: React.CSSProperties
}

const Arrow = ({ rotation = 'down', width = 7, height = 4, color = '#0B1F3A', style }: ArrowProps) => {
  const getRotation = (rotation: Rotation): string => {
    switch (rotation) {
      case 'up':
        return 'rotate(180deg)'
      case 'down':
        return 'rotate(0deg)'
      case 'left':
        return 'rotate(90deg)'
      case 'right':
      default:
        return 'rotate(-90deg)'
    }
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 7 4"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: getRotation(rotation), transformOrigin: 'center', ...style, transition: 'transform var(--transition-duration) ease' }}
    >
      <path d="M5.65002 0.65L3.15002 3.15L0.650024 0.65" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default Arrow