import React from 'react'

const HeaderFilterHorizontalIcon = ({ color = "#161C19", size = 20 }: { color?: string; size?: number }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2.5 5.83334H5" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M2.5 14.1667H7.5" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M15 14.1667H17.5" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M12.5 5.83334H17.5" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
      <path d="M5 5.83334C5 5.05677 5 4.66849 5.12687 4.36219C5.29602 3.95382 5.62048 3.62936 6.02886 3.4602C6.33515 3.33334 6.72343 3.33334 7.5 3.33334C8.27657 3.33334 8.66483 3.33334 8.97117 3.4602C9.3795 3.62936 9.704 3.95382 9.87317 4.36219C10 4.66849 10 5.05677 10 5.83334C10 6.6099 10 6.99819 9.87317 7.30448C9.704 7.71285 9.3795 8.03731 8.97117 8.20647C8.66483 8.33334 8.27657 8.33334 7.5 8.33334C6.72343 8.33334 6.33515 8.33334 6.02886 8.20647C5.62048 8.03731 5.29602 7.71285 5.12687 7.30448C5 6.99819 5 6.6099 5 5.83334Z" strokeWidth="1.65" stroke={color} />
      <path d="M10 14.1667C10 13.3901 10 13.0018 10.1268 12.6955C10.296 12.2872 10.6205 11.9627 11.0288 11.7935C11.3352 11.6667 11.7234 11.6667 12.5 11.6667C13.2766 11.6667 13.6648 11.6667 13.9712 11.7935C14.3795 11.9627 14.704 12.2872 14.8732 12.6955C15 13.0018 15 13.3901 15 14.1667C15 14.9432 15 15.3315 14.8732 15.6378C14.704 16.0462 14.3795 16.3707 13.9712 16.5398C13.6648 16.6667 13.2766 16.6667 12.5 16.6667C11.7234 16.6667 11.3352 16.6667 11.0288 16.5398C10.6205 16.3707 10.296 16.0462 10.1268 15.6378C10 15.3315 10 14.9432 10 14.1667Z" strokeWidth="1.65" stroke={color} />
    </svg>
  )
}

export default HeaderFilterHorizontalIcon
