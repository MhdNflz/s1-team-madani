// Feature: Ratings and Reviews
// Owner: 2412093
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import RatingStars from './RatingStars.jsx'
import { addReview } from './useReviews.js'

function ReviewForm({ vendorId, vendorName, vendors = [], onSubmitted }) {
  const { user } = useAuth()
  const [selectedVendorId, setSelectedVendorId] = useState(vendorId || '')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (!user) {
    return (
      <div className="card ratings-login-prompt">
        <p className="muted">
          Want to leave a rating? <Link to="/login">Log in</Link> to share your review.
        </p>
      </div>
    )
  }

  const effectiveVendorId = vendorId || selectedVendorId || vendors[0]?.id || ''
  const effectiveVendorName =
    vendorName || vendors.find((v) => v.id === effectiveVendorId)?.name || effectiveVendorId

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!effectiveVendorId) {
      setError('Please choose a vendor.')
      return
    }

    const trimmed = comment.trim()
    if (trimmed.length < 3 || trimmed.length > 300) {
      setError('Review comment must be between 3 and 300 characters.')
      return
    }

    setSubmitting(true)
    try {
      await addReview({
        vendorId: effectiveVendorId,
        vendorName: effectiveVendorName,
        rating,
        comment: trimmed,
        user,
      })
      setComment('')
      setRating(5)
      setSuccess('Thanks! Your review has been posted.')
      onSubmitted?.()
    } catch (err) {
      setError(err.message || 'Could not submit review.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="card form ratings-form" onSubmit={handleSubmit}>
      <h3>Write a review</h3>

      {!vendorId && vendors.length > 0 && (
        <>
          <label htmlFor="review-vendor">Shop</label>
          <select
            id="review-vendor"
            value={effectiveVendorId}
            onChange={(e) => setSelectedVendorId(e.target.value)}
          >
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </>
      )}

      <label>Your rating</label>
      <RatingStars value={rating} interactive onChange={setRating} size="lg" />

      <label htmlFor="review-comment">Your review</label>
      <textarea
        id="review-comment"
        rows={3}
        maxLength={300}
        placeholder="How was the food, portion, and pickup speed?"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <p className="muted ratings-char-count">{comment.trim().length}/300 characters</p>

      {error && <p className="field-error" role="alert">{error}</p>}
      {success && <p className="ratings-success" role="status">{success}</p>}

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? 'Posting…' : 'Post review'}
      </button>
    </form>
  )
}

export default ReviewForm
