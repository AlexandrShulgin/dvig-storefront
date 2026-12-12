'use client'

import React, { useState, useEffect } from 'react'

interface OrderBarcodeProps {
  orderId?: string | number | null
  className?: string
  style?: React.CSSProperties
  alt?: string
}

function optimizeBarcodeSvg(svgText: string): string {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  const cleanSvg = svgText.replace(
    /<rect\b[^>]*(?:fill=["'](?:#fff|#ffffff|white|none)["']|style=["'][^"']*(?:fill:\s*(?:#fff|#ffffff|white|none))[^"']*["'])[^>]*\/?>/gi,
    ''
  )

  const rectTagRegex = /<rect\b([^>]*)\/?>/gi
  let match: RegExpExecArray | null
  while ((match = rectTagRegex.exec(cleanSvg)) !== null) {
    const attrs = match[1]
    const xMatch = attrs.match(/\bx=["']?([\d.]+)["']?/)
    const widthMatch = attrs.match(/\bwidth=["']?([\d.]+)["']?/)
    const yMatch = attrs.match(/\by=["']?([\d.]+)["']?/)
    const heightMatch = attrs.match(/\bheight=["']?([\d.]+)["']?/)

    if (xMatch && widthMatch) {
      const x = parseFloat(xMatch[1])
      const w = parseFloat(widthMatch[1])
      if (!isNaN(x) && !isNaN(w) && w > 0) {
        if (x < minX) minX = x
        if (x + w > maxX) maxX = x + w
      }
    }
    if (yMatch && heightMatch) {
      const y = parseFloat(yMatch[1])
      const h = parseFloat(heightMatch[1])
      if (!isNaN(y) && !isNaN(h) && h > 0) {
        if (y < minY) minY = y
        if (y + h > maxY) maxY = y + h
      }
    }
  }

  const contentWidth = isFinite(minX) && isFinite(maxX) && maxX > minX ? maxX - minX : null
  const contentHeight = isFinite(minY) && isFinite(maxY) && maxY > minY ? maxY - minY : 64
  const startY = isFinite(minY) ? minY : 0

  return cleanSvg.replace(/<svg\b([^>]*)>/i, (_, attrs) => {
    let cleanedAttrs = attrs
      .replace(/\bwidth="[^"]*"/gi, '')
      .replace(/\bheight="[^"]*"/gi, '')
      .replace(/\bpreserveAspectRatio="[^"]*"/gi, '')
      .replace(/\bviewBox="[^"]*"/gi, '')

    if (contentWidth !== null) {
      return `<svg ${cleanedAttrs} viewBox="${minX} ${startY} ${contentWidth} ${contentHeight}" preserveAspectRatio="none" width="100%" height="100%" style="display:block;width:100%;height:100%;">`
    }

    return `<svg ${cleanedAttrs} preserveAspectRatio="none" width="100%" height="100%" style="display:block;width:100%;height:100%;">`
  })
}

export const OrderBarcode: React.FC<OrderBarcodeProps> = ({
  orderId,
  className,
  style,
  alt = 'Штрих-код заказа',
}) => {
  const [svgHtml, setSvgHtml] = useState<string>('')

  const fallbackUrl = orderId
    ? `/api/order/${orderId}/barcode.svg?include_number=false`
    : ''

  useEffect(() => {
    if (!orderId) {
      setSvgHtml('')
      return
    }

    let isMounted = true
    const url = `/api/order/${orderId}/barcode.svg?include_number=false`

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch barcode')
        return res.text()
      })
      .then((svgText) => {
        if (!isMounted) return
        const optimized = optimizeBarcodeSvg(svgText)
        setSvgHtml(optimized)
      })
      .catch(() => {
        if (isMounted) setSvgHtml('')
      })

    return () => {
      isMounted = false
    }
  }, [orderId])

  if (!svgHtml) {
    if (!fallbackUrl) return null
    return (
      <img
        src={fallbackUrl}
        alt={alt}
        className={className}
        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'fill', ...style }}
      />
    )
  }

  return (
    <div
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  )
}

export default OrderBarcode
