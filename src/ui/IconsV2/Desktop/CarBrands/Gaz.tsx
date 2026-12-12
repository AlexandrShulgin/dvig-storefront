import React from 'react'

const Gaz = ({ color = "#111827" }: { color?: string }) => {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M0.00481719 10H14.7711L16.5739 13.0942H19.3552L19.357 12.1068H18.5903L19.1281 11.1544H16.3468L16.3477 10H23.7945L23.7965 10.2333L23.0412 11.6152L24 11.6124V13.9967H12.1183L11.9083 13.5833H9.69614L9.52798 14H8.05041L9.16639 11.1595L5.00302 11.1621V13.9967H0L0.00481719 10ZM11.4458 12.7237L10.6416 11.1752L10.0328 12.7237H11.4458Z" fill={color} />
    </svg>
  )
}

export default Gaz
