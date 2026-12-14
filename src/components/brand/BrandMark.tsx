import { useId } from 'react'
import { cn } from '../../lib/utils'

export function BrandMark({
  size = 36,
  className,
}: {
  size?: number
  className?: string
}) {
  const gradientId = useId().replace(/:/g, '')

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="Drp Compiler logo"
    >
      <rect width="48" height="48" rx="14" fill={`url(#${gradientId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="46.5"
        height="46.5"
        rx="13.25"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path
        d="M13 16.5h8.2c5.6 0 9.3 3 9.3 7.5s-3.7 7.5-9.3 7.5H13V16.5Zm8.2 11.2c2.8 0 4.2-1.2 4.2-3.7s-1.4-3.7-4.2-3.7H18v7.4h3.2Z"
        fill="#041018"
      />
      <circle cx="35" cy="20" r="2.4" fill="#041018" fillOpacity="0.85" />
      <path
        d="M31.5 31.5 35 28l3.5 3.5"
        stroke="#041018"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="48"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#22D3EE" />
          <stop offset="0.55" stopColor="#38BDF8" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  )
}
