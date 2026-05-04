'use client'

interface TopicFilterProps {
  topics: string[]
  selectedTopics: string[]
  onTopicsChange: (topics: string[]) => void
}

export function TopicFilter({ topics, selectedTopics, onTopicsChange }: TopicFilterProps) {
  const allSelected = topics.length > 0 && selectedTopics.length === topics.length

  function handleSelectAll() {
    onTopicsChange([...topics])
  }

  function handleClear() {
    onTopicsChange([])
  }

  function handleToggle(topic: string) {
    if (selectedTopics.includes(topic)) {
      onTopicsChange(selectedTopics.filter((t) => t !== topic))
    } else {
      onTopicsChange([...selectedTopics, topic])
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">หัวข้อ</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSelectAll}
            disabled={allSelected}
            className="text-xs text-bio-green hover:text-bio-green-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
          >
            เลือกทั้งหมด
          </button>
          <span className="text-gray-300 text-xs">|</span>
          <button
            type="button"
            onClick={handleClear}
            disabled={selectedTopics.length === 0}
            className="text-xs text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
          >
            ล้าง
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {topics.map((topic) => {
          const checked = selectedTopics.includes(topic)
          return (
            <label
              key={topic}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => handleToggle(topic)}
                className="h-4 w-4 rounded border-gray-300 text-bio-green focus:ring-bio-green focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 leading-tight">
                {topic}
              </span>
            </label>
          )
        })}
      </div>

      {selectedTopics.length > 0 && (
        <p className="mt-2 text-xs text-bio-green-700">
          เลือกแล้ว {selectedTopics.length} / {topics.length} หัวข้อ
        </p>
      )}
    </div>
  )
}
