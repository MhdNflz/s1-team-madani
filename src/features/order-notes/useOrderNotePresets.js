// Feature: order-notes · 2411467
import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker caches it (my route in vite.config.js).
export function useOrderNotePresets() {
  const [presets, setPresets] = useState([])

  useEffect(() => {
    fetch('/data/order-notes.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => setPresets(Array.isArray(data.presets) ? data.presets : []))
      .catch(() => setPresets([])) // offline and never loaded before
  }, [])

  return presets
}
