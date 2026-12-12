import React from 'react'

interface HistoryProps {
  color?: string
}

const History: React.FC<HistoryProps> = () => {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g clipPath="url(#clip0_142_1351)">
        <path d="M9 5.625V9L11.8125 10.6875" stroke="#0B1F3A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5.0625 7.3125H2.25V4.5" stroke="#0B1F3A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.75312 13.4998C5.63763 14.3344 6.74849 14.8899 7.94688 15.0968C9.14528 15.3037 10.3781 15.1529 11.4912 14.6632C12.6044 14.1734 13.5486 13.3666 14.2058 12.3433C14.863 11.3201 15.2041 10.1258 15.1865 8.90982C15.1688 7.69382 14.7933 6.50998 14.1067 5.50621C13.4201 4.50244 12.4529 3.72325 11.326 3.26601C10.1991 2.80877 8.96247 2.69374 7.77057 2.93531C6.57868 3.17687 5.4844 3.76432 4.62445 4.62424C3.79687 5.46236 3.11344 6.25267 2.25 7.31228" stroke="#0B1F3A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <defs>
        <clipPath id="clip0_142_1351">
          <rect width="18" height="18" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export default History
