import React from 'react'

const GridViewIcon = ({ active }: { active?: boolean }) => {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="6" height="6" rx="1" fill={active ? "#111827" : "#9CA3AF"} />
      <rect x="10" y="2" width="6" height="6" rx="1" fill={active ? "#111827" : "#9CA3AF"} />
      <rect x="2" y="10" width="6" height="6" rx="1" fill={active ? "#111827" : "#9CA3AF"} />
      <rect x="10" y="10" width="6" height="6" rx="1" fill={active ? "#111827" : "#9CA3AF"} />
    </svg>
  )
}

export default GridViewIcon
