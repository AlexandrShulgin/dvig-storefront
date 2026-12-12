import React from 'react'

interface PlaneIconProps {
  color?: string
  width?: number
  height?: number
  className?: string
}

const PlaneIcon: React.FC<PlaneIconProps> = ({ color = '#111827', width = 18, height = 18, className }) => {
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 15 15" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path 
        d="M13.0996 5.68941C13.2131 5.65464 13.3127 5.58485 13.3841 5.49004C13.4556 5.39523 13.4952 5.28026 13.4973 5.16157C13.4994 5.04289 13.4639 4.92659 13.3959 4.8293C13.3279 4.73202 13.2308 4.65874 13.1186 4.61996L0.743623 0.0299582C0.644351 -0.00380508 0.537619 -0.00914838 0.435471 0.0145312C0.333324 0.0382108 0.239829 0.0899708 0.165538 0.163969C0.0912473 0.237967 0.0391119 0.331257 0.0150365 0.43331C-0.00904583 0.535364 -0.00412349 0.642117 0.0292479 0.741521L4.61925 13.1165C4.65803 13.2287 4.7313 13.3258 4.82859 13.3938C4.92588 13.4618 5.04218 13.4973 5.16086 13.4952C5.27955 13.4931 5.39452 13.4535 5.48933 13.382C5.58414 13.3106 5.65393 13.211 5.6887 13.0975L7.3094 7.3066L13.0996 5.68941Z" 
        stroke={color} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        transform="matrix(-1 0 0 1 14.2474 0.75)"
      />
    </svg>
  )
}

export default PlaneIcon
