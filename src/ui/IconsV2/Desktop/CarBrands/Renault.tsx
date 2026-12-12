import React from 'react'

const Renault = ({ color = "#111827" }: { color?: string }) => {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.463 11.99L13.366 4.298L12.442 6.005L15.655 11.99L10.172 22.273L4.68996 11.99L11.096 0H9.26996L2.88196 11.99L9.26896 24H11.076L17.463 11.99ZM21.118 11.99L14.711 0H12.904L6.51696 11.99L10.634 19.702L11.538 17.995L8.34496 11.99L13.808 1.727L19.29 11.99L12.904 24H14.711L21.118 11.99Z" fill={color} />
    </svg>
  )
}

export default Renault
