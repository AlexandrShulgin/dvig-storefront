import React from 'react'
import Image from 'next/image'
import smallChevronImg from '@/ui/IconsV3/chevron-small.png'

interface Props {
  className?: string
  style?: React.CSSProperties
}

export const BrandChevron: React.FC<Props> = ({ className, style }) => {
  return (
    <Image
      src={smallChevronImg}
      alt=""
      width={4}
      height={6}
      className={className}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style,
      }}
      unoptimized
    />
  )
}

export default BrandChevron

