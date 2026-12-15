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