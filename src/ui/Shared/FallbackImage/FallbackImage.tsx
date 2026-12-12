'use client'

import React, { useState, useEffect } from 'react'
import Image, { ImageProps } from 'next/image'
import { getS3FallbackUrl, isCdnUrl } from '@/utils/imageFallback'

export interface FallbackImageProps extends Omit<ImageProps, 'src'> {
  src?: ImageProps['src'] | null
  fallbackSrc?: ImageProps['src']
}

export const FallbackImage: React.FC<FallbackImageProps> = ({
  src,
  fallbackSrc = '',
  alt = '',
  onError,
  ...props
}) => {
  const initialSrc = src || fallbackSrc
  const [currentSrc, setCurrentSrc] = useState(initialSrc)
  const [hasRetriedS3, setHasRetriedS3] = useState(false)

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc)
    setHasRetriedS3(false)
  }, [src, fallbackSrc])

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (
      typeof currentSrc === 'string' &&
      isCdnUrl(currentSrc) &&
      !hasRetriedS3
    ) {
      const s3Url = getS3FallbackUrl(currentSrc)
      setHasRetriedS3(true)
      setCurrentSrc(s3Url)
    } else {
      setCurrentSrc(fallbackSrc || '')
    }

    if (onError) {
      onError(e)
    }
  }

  const finalSrc = currentSrc || fallbackSrc
  if (!finalSrc) {
    return null
  }

  return (
    <Image
      unoptimized
      {...props}
      src={finalSrc}
      alt={alt}
      onError={handleError}
    />
  )
}

export interface FallbackImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string
  fallbackSrc?: string | { src: string }
}

export const FallbackImg: React.FC<FallbackImgProps> = ({
  src,
  fallbackSrc = '',
  alt = '',
  onError,
  ...props
}) => {
  const initialSrc = typeof src === 'string' ? src : fallbackSrc
  const [currentSrc, setCurrentSrc] = useState(initialSrc)
  const [hasRetriedS3, setHasRetriedS3] = useState(false)

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc)
    setHasRetriedS3(false)
  }, [src, fallbackSrc])

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (
      typeof currentSrc === 'string' &&
      isCdnUrl(currentSrc) &&
      !hasRetriedS3
    ) {
      const s3Url = getS3FallbackUrl(currentSrc)
      setHasRetriedS3(true)
      setCurrentSrc(s3Url)
    } else {
      const fallback = typeof fallbackSrc === 'string' ? fallbackSrc : fallbackSrc?.src || ''
      setCurrentSrc(fallback)
    }

    if (onError) {
      onError(e)
    }
  }

  const displaySrc = typeof currentSrc === 'string' ? currentSrc : currentSrc?.src || ''
  if (!displaySrc) {
    return null
  }

  return (
    <img
      {...props}
      src={displaySrc}
      alt={alt}
      onError={handleError}
    />
  )
}

export default FallbackImage
