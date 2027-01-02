// Feature: order-notes · 2411467
export function addCartLine(cart, item, note = '') {
  const cleanNote = note.trim()
  const existing = cart.find(
    (line) => line.item.id === item.id && (line.note ?? '') === cleanNote,
  )

  if (existing) {
    return cart.map((line) =>
      line.id === existing.id ? { ...line, qty: line.qty + 1 } : line,
    )
  }

  return [...cart, { id: crypto.randomUUID(), item, qty: 1, note: cleanNote }]
}

function splitNoteParts(currentNote = '') {
  return currentNote
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
}

export function hasNotePreset(currentNote, preset) {
  const target = preset.trim().toLowerCase()
  return splitNoteParts(currentNote).some((part) => part.toLowerCase() === target)
}

export function toggleNotePreset(currentNote = '', preset, maxLength = 120) {
  const parts = splitNoteParts(currentNote)
  const target = preset.trim().toLowerCase()

  if (parts.some((part) => part.toLowerCase() === target)) {
    return parts.filter((part) => part.toLowerCase() !== target).join(', ')
  }

  const next = [...parts, preset.trim()].join(', ')
  return next.length <= maxLength ? next : currentNote
}

export function NotePresetChips({ presets = [], value = '', onChange, maxLength = 120 }) {
  if (!Array.isArray(presets) || presets.length === 0) return null

  return (
    <div className="note-presets" role="group" aria-label="Quick order notes">
      {presets.map((preset) => {
        const active = hasNotePreset(value, preset)
        return (
          <button
            type="button"
            key={preset}
            className={active ? 'note-chip active' : 'note-chip'}
            aria-pressed={active}
            onClick={() => onChange?.(toggleNotePreset(value, preset, maxLength))}
          >
            {preset}
          </button>
        )
      })}
    </div>
  )
}
