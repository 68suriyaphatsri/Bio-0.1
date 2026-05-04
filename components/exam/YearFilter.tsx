'use client'

interface YearFilterProps {
  years: number[]
  selectedYear: number
  onYearChange: (year: number) => void
}

export function YearFilter({ years, selectedYear, onYearChange }: YearFilterProps) {
  return (
    <div>
      <label htmlFor="year-select" className="block text-sm font-semibold text-gray-700 mb-2">
        ปีการสอบ
      </label>
      <select
        id="year-select"
        value={selectedYear}
        onChange={(e) => onYearChange(Number(e.target.value))}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm focus:border-bio-green focus:outline-none focus:ring-1 focus:ring-bio-green"
      >
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
      {years.length <= 1 && (
        <p className="mt-1 text-xs text-gray-400">ขณะนี้มีข้อมูลปี {selectedYear} เท่านั้น</p>
      )}
    </div>
  )
}
