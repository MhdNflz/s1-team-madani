// Feature: Group orders
// Owner: 2413257
import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../../firebase.js'

export function useMyGroupOrders(uid) {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const myGroups = query(
      collection(db, 'groupOrders'),
      where('members', 'array-contains', uid),
    )

    const unsubscribe = onSnapshot(
      myGroups,
      (snap) => {
        const next = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        next.sort((a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity))
        setGroups(next)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [uid])

  return { groups, loading, error }
}
