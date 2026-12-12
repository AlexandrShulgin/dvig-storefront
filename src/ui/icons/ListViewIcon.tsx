import React from 'react'

const ListViewIcon = ({ active }: { active?: boolean }) => {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="4" width="14" height="3" rx="1" fill={active ? "#111827" : "#9CA3AF"} />
      <rect x="2" y="11" width="14" height="3" rx="1" fill={active ? "#111827" : "#9CA3AF"} />
    </svg>
  )
}

export default ListViewIcon
