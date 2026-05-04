import type { HTMLAttributes } from 'react'

interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value: number
  max: number
  showLabel?: boolean
}

export function ProgressBar({
  value,
  max,
  showLabel = true,
  className = '',
  ...props
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)))

  return (
    <div className={['space-y-1', className].join(' ')} {...props}>
      {showLabel && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>ความคืบหน้า</span>
          <span className="font-medium text-bio-green">
            {value} / {max}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={`${value} of ${max}`}
        className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className="h-full rounded-full bg-bio-green transition-all duration-300 ease-in-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
