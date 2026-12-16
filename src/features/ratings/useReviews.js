// Feature: Ratings and Reviews
// Owner: 2412093
import { useEffect, useMemo, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

const CACHE_PREFIX = 'campuseats_reviews_'

function getCacheKey(vendorId) {
  return `${CACHE_PREFIX}${vendorId || 'all'}`
}

function readCachedReviews(vendorId) {
  try {
    const raw = localStorage.getItem(getCacheKey(vendorId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeCachedReviews(vendorId, items) {
  try {
    localStorage.setItem(getCacheKey(vendorId), JSON.stringify(items))
  } catch {
    // Ignore storage quota errors
  }
}

function toMillis(value) {
  if (!value) return 0
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (typeof value.seconds === 'number') return value.seconds * 1000
  if (typeof value === 'number') return value
  return 0
}

function serializeReview(docSnap) {
  const data = docSnap.data()
  return {
    id: docSnap.id,
    ...data,
    createdAtMillis: toMillis(data.createdAt),
  }
}

export function useReviews(vendorId = null) {
  const [reviews, setReviews] = useState(() => readCachedReviews(vendorId))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )

  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    const cached = readCachedReviews(vendorId)
    setReviews(cached)
    setLoading(true)
    setError(null)

    let unsubscribe = () => {}
    try {
      const reviewsRef = collection(db, 'reviews')
      // Avoid combining where() + orderBy() so no composite Firestore index is required.
      const q = vendorId
        ? query(reviewsRef, where('vendorId', '==', vendorId))
        : query(reviewsRef, orderBy('createdAt', 'desc'))

      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const next = snapshot.docs
            .map(serializeReview)
            .sort((a, b) => (b.createdAtMillis ?? 0) - (a.createdAtMillis ?? 0))
          setReviews(next)
          writeCachedReviews(vendorId, next)
          setLoading(false)
          setError(null)
        },
        (err) => {
          setReviews(readCachedReviews(vendorId))
          setError(err.message || 'Unable to sync reviews right now.')
          setLoading(false)
        },
      )
    } catch (err) {
      setError(err.message || 'Unable to connect to reviews.')
      setLoading(false)
    }

    return () => unsubscribe()
  }, [vendorId])

  const { averageRating, reviewCount } = useMemo(() => {
    const count = reviews.length
    if (count === 0) return { averageRating: 0, reviewCount: 0 }
    const sum = reviews.reduce((acc, item) => acc + (Number(item.rating) || 0), 0)
    return {
      averageRating: Number((sum / count).toFixed(1)),
      reviewCount: count,
    }
  }, [reviews])

  return { reviews, loading, error, isOffline, averageRating, reviewCount }
}

export function useUserRole(user) {
  const [role, setRole] = useState('student')
  const uid = user?.uid ?? null

  useEffect(() => {
    if (!uid) {
      setRole('student')
      return undefined
    }

    let unsubscribe = () => {}
    try {
      const userRef = doc(db, 'users', uid)
      unsubscribe = onSnapshot(
        userRef,
        (snap) => {
          setRole(snap.exists() ? snap.data()?.role || 'student' : 'student')
        },
        () => {
          setRole('student')
        },
      )
    } catch {
      setRole('student')
    }

    return () => unsubscribe()
  }, [uid])

  return role
}

export function addReview({ vendorId, vendorName, rating, comment, user }) {
  return addDoc(collection(db, 'reviews'), {
    vendorId,
    vendorName,
    studentUid: user.uid,
    studentName: user.displayName || user.email || 'Student',
    rating: Number(rating),
    comment: comment.trim(),
    vendorReply: '',
    status: 'published',
    createdAt: serverTimestamp(),
  })
}

export function updateReview(reviewId, { rating, comment }) {
  return updateDoc(doc(db, 'reviews', reviewId), {
    rating: Number(rating),
    comment: comment.trim(),
    updatedAt: serverTimestamp(),
  })
}

export function replyToReview(reviewId, vendorReply) {
  return updateDoc(doc(db, 'reviews', reviewId), {
    vendorReply: vendorReply.trim(),
    repliedAt: serverTimestamp(),
  })
}

export function deleteReview(reviewId) {
  return deleteDoc(doc(db, 'reviews', reviewId))
}
