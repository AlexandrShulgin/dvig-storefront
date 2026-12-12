import React from 'react'
import Image from 'next/image'
import titleChevronImg from '@/ui/IconsV3/chevron-title.png'

interface Props {
  className?: string
  style?: React.CSSProperties
}

export const TitleChevron: React.FC<Props> = ({ className, style }) => {
  return (
    <Image
      src={titleChevronImg}
      alt=""
      width={7}
      height={10}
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

export default TitleChevron

