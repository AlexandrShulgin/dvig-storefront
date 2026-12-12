import React from 'react'

const HeaderFavoriteIcon = ({ color = "#161C1A", size = 20 }: { color?: string; size?: number }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8.67554 16.6399C6.32447 14.8817 1.66663 10.8625 1.66663 7.24552C1.66663 4.85484 3.42101 2.91682 5.83329 2.91682C7.08329 2.91682 8.33329 3.33348 9.99996 5.00015C11.6666 3.33348 12.9166 2.91682 14.1666 2.91682C16.5789 2.91682 18.3333 4.85484 18.3333 7.24552C18.3333 10.8625 13.6755 14.8817 11.3244 16.6399C10.5332 17.2315 9.46671 17.2315 8.67554 16.6399Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
    </svg>
  )
}

export default HeaderFavoriteIcon
