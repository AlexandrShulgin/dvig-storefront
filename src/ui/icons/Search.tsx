import React from 'react'

interface SearchProps {
  color?: string
  width?: number
  height?: number
  style?: React.CSSProperties
}

const Search: React.FC<SearchProps> = ({ color = '#6C738A', width = 15, height = 15, style }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      <path d="M7.18762 0.681641C10.7741 0.681641 13.6935 3.60102 13.6935 7.1875C13.6935 10.774 10.7741 13.6934 7.18762 13.6934C3.60114 13.6934 0.681763 10.774 0.681763 7.1875C0.681763 3.60102 3.60114 0.681641 7.18762 0.681641ZM7.18762 1.81836C4.22417 1.81836 1.81848 4.23015 1.81848 7.1875C1.81848 10.1448 4.22417 12.5566 7.18762 12.5566C10.1511 12.5566 12.5568 10.1448 12.5568 7.1875C12.5568 4.23015 10.1511 1.81836 7.18762 1.81836Z" fill={color} stroke={color} strokeWidth="0.2" />
      <path d="M12.0981 12.0982C12.3184 11.8779 12.6816 11.8779 12.9019 12.0982L14.1519 13.3482C14.3721 13.5686 14.3721 13.9317 14.1519 14.152C14.0384 14.2654 13.8934 14.3189 13.7495 14.3189C13.6058 14.3189 13.4615 14.2653 13.3481 14.152L12.0981 12.902C11.8778 12.6817 11.8778 12.3185 12.0981 12.0982Z" fill={color} stroke={color} strokeWidth="0.2" />
    </svg>
  )
}

export default Search