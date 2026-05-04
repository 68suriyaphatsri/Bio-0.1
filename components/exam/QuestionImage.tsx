'use client'

// Requirements: 3.8

import { useState } from 'react'
import Image from 'next/image'

interface QuestionImageProps {
  imageUrl: string
  alt?: string
}

function normalizeImageUrl(url: string): string {
  // Already absolute URL
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  // Already has leading slash
  if (url.startsWith('/')) return url
  // Relative filename — serve from /public root
  return `/${url}`
}

export function QuestionImage({ imageUrl, alt = 'ภาพประกอบคำถาม' }: QuestionImageProps) {
  const [hasError, setHasError] = useState(false)

  const src = normalizeImageUrl(imageUrl)

  if (hasError) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-4 py-8 text-sm text-gray-500">
        {alt}
      </div>
    )
  }

  return (
    <div className="flex justify-center">
      <div className="relative overflow-hidden rounded-lg max-w-sm w-full">
        <Image
          src={src}
          alt={alt}
          width={400}
          height={300}
          className="h-auto w-full object-contain"
          onError={() => setHasError(true)}
          unoptimized
        />
      </div>
    </div>
  )
}
