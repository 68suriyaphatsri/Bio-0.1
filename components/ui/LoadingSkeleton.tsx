import type { HTMLAttributes } from 'react'

interface LoadingSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: string
  height?: string
}

export function LoadingSkeleton({
  width = '100%',
  height = '1rem',
  className = '',
  style,
  ...props
}: LoadingSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading..."
      className={['animate-pulse rounded-md bg-gray-200', className].join(' ')}
      style={{ width, height, ...style }}
      {...props}
    />
  )
}
