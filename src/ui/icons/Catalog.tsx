import React from 'react'

interface CatalogProps {
  color?: string;
  width?: number;
  height?: number;
}

const Catalog = ({ color = "#273238", width = 14, height = 14 }: CatalogProps) => {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5.22461 0.850098H1.72461C1.24136 0.850098 0.849609 1.24185 0.849609 1.7251V5.2251C0.849609 5.70835 1.24136 6.1001 1.72461 6.1001H5.22461C5.70786 6.1001 6.09961 5.70835 6.09961 5.2251V1.7251C6.09961 1.24185 5.70786 0.850098 5.22461 0.850098Z" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.22461 9.6001H1.72461C1.24136 9.6001 0.849609 9.99185 0.849609 10.4751V13.9751C0.849609 14.4583 1.24136 14.8501 1.72461 14.8501H5.22461C5.70786 14.8501 6.09961 14.4583 6.09961 13.9751V10.4751C6.09961 9.99185 5.70786 9.6001 5.22461 9.6001Z" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.9746 9.6001H10.4746C9.99136 9.6001 9.59961 9.99185 9.59961 10.4751V13.9751C9.59961 14.4583 9.99136 14.8501 10.4746 14.8501H13.9746C14.4579 14.8501 14.8496 14.4583 14.8496 13.9751V10.4751C14.8496 9.99185 14.4579 9.6001 13.9746 9.6001Z" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.9746 0.850098H10.4746C9.99136 0.850098 9.59961 1.24185 9.59961 1.7251V5.2251C9.59961 5.70835 9.99136 6.1001 10.4746 6.1001H13.9746C14.4579 6.1001 14.8496 5.70835 14.8496 5.2251V1.7251C14.8496 1.24185 14.4579 0.850098 13.9746 0.850098Z" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default Catalog