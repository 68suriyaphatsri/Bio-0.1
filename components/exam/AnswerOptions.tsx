'use client'

// Requirements: 3.1, 3.2, 7.6

import { useCallback, useRef } from 'react'

interface AnswerOptionsProps {
  options: Record<string, string>
  selectedOption: string | null
  onSelect: (option: string) => void
}

const OPTION_ORDER = ['ก', 'ข', 'ค', 'ง']

export function AnswerOptions({ options, selectedOption, onSelect }: AnswerOptionsProps) {
  // Build ordered list of keys that actually exist in options
  const orderedKeys = OPTION_ORDER.filter((k) => k in options)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!orderedKeys.length) return

      const currentIdx = selectedOption ? orderedKeys.indexOf(selectedOption) : -1

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault()
        const nextIdx = currentIdx < orderedKeys.length - 1 ? currentIdx + 1 : 0
        onSelect(orderedKeys[nextIdx])
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault()
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : orderedKeys.length - 1
        onSelect(orderedKeys[prevIdx])
      } else if (e.key === 'Enter' && selectedOption) {
        e.preventDefault()
        onSelect(selectedOption)
      }
    },
    [orderedKeys, selectedOption, onSelect]
  )

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label="Answer options"
      onKeyDown={handleKeyDown}
      className="space-y-3"
    >
      {orderedKeys.map((key) => {
        const isSelected = selectedOption === key
        return (
          <label
            key={key}
            className={[
              'flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors',
              isSelected
                ? 'border-[#10b981] bg-[#10b981]/10'
                : 'border-gray-200 bg-white hover:border-[#10b981]/50 hover:bg-gray-50',
            ].join(' ')}
          >
            <input
              type="radio"
              name="answer-option"
              value={key}
              checked={isSelected}
              onChange={() => onSelect(key)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#10b981]"
              aria-label={`ตัวเลือก ${key}`}
            />
            <span className="text-sm leading-relaxed text-gray-800">
              <span className="mr-2 font-semibold text-[#065f46]">{key}.</span>
              {options[key]}
            </span>
          </label>
        )
      })}
    </div>
  )
}
