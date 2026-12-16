// Feature: Group orders
// Owner: 2413257
import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase.js'

export function useGroupOrder(code) {
  const [group, setGroup] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setGroup(null)
    setItems([])
    setLoading(true)
    setError(null)

    function handleError(err) {
      setError(
        err.code === 'permission-denied'
          ? 'You are not a member of this group order.'
          : err.message,
      )
      setLoading(false)
    }

    const groupRef = doc(db, 'groupOrders', code)

    const unsubscribeGroup = onSnapshot(
      groupRef,
      (snap) => {
        setGroup(snap.exists() ? { id: snap.id, ...snap.data() } : null)
        setLoading(false)
      },
      handleError,
    )

    const unsubscribeItems = onSnapshot(
      collection(groupRef, 'items'),
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      handleError,
    )

    return () => {
      unsubscribeGroup()
      unsubscribeItems()
    }
  }, [code])

  const total = items.reduce((sum, line) => sum + line.price * line.qty, 0)

  return { group, items, total, loading, error }
}
