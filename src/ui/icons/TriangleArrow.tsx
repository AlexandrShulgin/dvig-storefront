import React from 'react'

const TriangleArrow = ({ color, width = 8, height = 8 }: { color: string, width?: number, height?: number }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginTop: '2px', transition: 'fill var(--transition-duration) ease' }}>
      <path d="M0.767943 1.35057L3.50958 6.0861C3.66108 6.34782 3.73685 6.47869 3.83571 6.52264C3.92191 6.56097 4.02035 6.56097 4.10658 6.52264C4.20541 6.47869 4.28118 6.34783 4.43268 6.0861L7.17431 1.35057C7.32638 1.0879 7.40241 0.956571 7.39118 0.848771C7.38138 0.754771 7.33211 0.669338 7.25568 0.613738C7.16801 0.550004 7.01628 0.550004 6.71275 0.550004H1.2295C0.925996 0.550004 0.774239 0.550004 0.686589 0.613738C0.610136 0.669338 0.560879 0.754771 0.551076 0.848771C0.539839 0.956571 0.615873 1.0879 0.767943 1.35057Z" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default TriangleArrow