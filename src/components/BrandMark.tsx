import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'h-7 w-7 shrink-0',
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="7" fill="#1F2B5B" />
      <path
        d="M16 11.2C16 9.1 18.2 7.5 20.8 7.5C23.8 7.5 26 9.8 26 12.9C26 17.6 20.2 21.8 16 25.2C11.8 21.8 6 17.6 6 12.9C6 9.8 8.2 7.5 11.2 7.5C13.8 7.5 16 9.1 16 11.2Z"
        fill="#FFFFFF"
      />
      <path
        d="M5.5 15.4H11.8L13.8 11.4L16.8 19.6L19.1 14L20.4 15.4H26.5"
        stroke="#1F2B5B"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
