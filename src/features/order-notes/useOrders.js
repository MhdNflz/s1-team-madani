// Feature: order-notes · 2411467
import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

function toMillis(value) {
  if (!value) return 0
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (typeof value.seconds === 'number') return value.seconds * 1000
  if (typeof value === 'number') return value
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function createOrderRecord({ user, details, lines }) {
  const cleanLines = (Array.isArray(lines) ? lines : []).map((line) => ({
    id: line.id ?? line.item.id,
    item: {
      id: line.item.id,
      name: line.item.name,
      price: line.item.price,
      category: line.item.category ?? '',
    },
    qty: line.qty,
    note: (line.note ?? '').trim(),
  }))

  const total = cleanLines.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  return {
    studentUid: user.uid,
    name: details.name.trim(),
    mahallah: details.mahallah,
    pickupTime: details.pickupTime,
    status: 'Received',
    items: cleanLines,
    total,
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  }
}

// Offline, `await addDoc(...)` waits until the phone reconnects (maybe hours).
// Do NOT await: Firestore updates the local cache at once and queues the write.
export function queueOrderWrite(orderRecord, onError) {
  addDoc(collection(db, 'orders'), orderRecord).catch((err) => {
    onError?.(err?.code || err?.message || 'Failed to save order.')
  })
}

export function useOrders(uid) {
  const [orders, setOrders] = useState([])
  const [fromCache, setFromCache] = useState(false)
  const [loading, setLoading] = useState(Boolean(uid))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!uid) {
      setOrders([])
      setFromCache(false)
      setLoading(false)
      setError('')
      return undefined
    }

    setLoading(true)
    setError('')

    // Avoid combining where() + orderBy() so no composite Firestore index is required.
    const q = query(collection(db, 'orders'), where('studentUid', '==', uid))

    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        setFromCache(snap.metadata.fromCache)
        const next = snap.docs
          .map((d) => ({
            id: d.id,
            ...d.data({ serverTimestamps: 'estimate' }),
            pending: d.metadata.hasPendingWrites,
          }))
          .sort(
            (a, b) =>
              (b.createdAtMs || toMillis(b.createdAt)) -
              (a.createdAtMs || toMillis(a.createdAt)),
          )
        setOrders(next)
        setLoading(false)
        setError('')
      },
      (err) => {
        setError(err?.code || err?.message || 'Unable to load orders.')
        setLoading(false)
      },
    )
  }, [uid])

  return { orders, fromCache, loading, error }
}
