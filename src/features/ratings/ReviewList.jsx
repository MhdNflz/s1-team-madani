// Feature: Ratings and Reviews
// Owner: 2412093
import { useState } from 'react'
import { Link } from 'react-router'
import RatingStars from './RatingStars.jsx'
import { deleteReview, replyToReview, updateReview } from './useReviews.js'

function formatReviewDate(review) {
  const millis = review.createdAtMillis
  if (!millis) return 'Just now'
  return new Date(millis).toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function ReviewList({ reviews, currentUser, userRole, showVendorName = false }) {
  const [starFilter, setStarFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState('')
  const [replyingId, setReplyingId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const canReply = userRole === 'vendor' || userRole === 'admin'
  const filteredReviews =
    starFilter === 'All'
      ? reviews
      : reviews.filter((r) => Number(r.rating) === Number(starFilter))

  function startEdit(review) {
    setActionError('')
    setReplyingId(null)
    setEditingId(review.id)
    setEditRating(Number(review.rating) || 5)
    setEditComment(review.comment || '')
  }

  async function saveEdit(reviewId) {
    const trimmed = editComment.trim()
    if (trimmed.length < 3 || trimmed.length > 300) {
      setActionError('Review comment must be between 3 and 300 characters.')
      return
    }
    setBusyId(reviewId)
    setActionError('')
    try {
      await updateReview(reviewId, { rating: editRating, comment: trimmed })
      setEditingId(null)
    } catch (err) {
      setActionError(err.message || 'Failed to update review.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(reviewId) {
    setBusyId(reviewId)
    setActionError('')
    try {
      await deleteReview(reviewId)
      if (selectedId === reviewId) setSelectedId(null)
    } catch (err) {
      setActionError(err.message || 'Failed to delete review.')
    } finally {
      setBusyId(null)
    }
  }

  function startReply(review) {
    setActionError('')
    setEditingId(null)
    setReplyingId(review.id)
    setReplyText(review.vendorReply || '')
  }

  async function saveReply(reviewId) {
    if (replyText.trim().length > 300) {
      setActionError('Reply must be 300 characters or less.')
      return
    }
    setBusyId(reviewId)
    setActionError('')
    try {
      await replyToReview(reviewId, replyText)
      setReplyingId(null)
    } catch (err) {
      setActionError(err.message || 'Failed to save vendor reply.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="ratings-list-wrap">
      <div className="category-filter" role="group" aria-label="Filter reviews by rating">
        {['All', 5, 4, 3, 2, 1].map((opt) => (
          <button
            key={opt}
            type="button"
            className={starFilter === opt ? 'active' : ''}
            onClick={() => setStarFilter(opt)}
          >
            {opt === 'All' ? 'All stars' : `${opt}★`}
          </button>
        ))}
      </div>

      {actionError && <p className="field-error" role="alert">{actionError}</p>}

      {filteredReviews.length === 0 ? (
        <p className="muted">No reviews match this filter yet.</p>
      ) : (
        <ul className="ratings-list">
          {filteredReviews.map((review) => {
            const isAuthor = currentUser?.uid === review.studentUid
            const isAdmin = userRole === 'admin'
            const isSelected = selectedId === review.id
            const isBusy = busyId === review.id

            return (
              <li
                key={review.id}
                className={`card ratings-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedId((prev) => (prev === review.id ? null : review.id))}
              >
                <div className="ratings-card-head">
                  <div>
                    <p className="cart-name">{review.studentName || 'Student'}</p>
                    {showVendorName && review.vendorId && (
                      <p className="muted">
                        Shop:{' '}
                        <Link
                          to={`/vendor/${review.vendorId}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {review.vendorName || review.vendorId}
                        </Link>
                      </p>
                    )}
                  </div>
                  <div className="ratings-meta">
                    <RatingStars value={review.rating} />
                    <span className="muted">{formatReviewDate(review)}</span>
                  </div>
                </div>

                {editingId === review.id ? (
                  <div className="ratings-inline-form" onClick={(e) => e.stopPropagation()}>
                    <RatingStars value={editRating} interactive onChange={setEditRating} />
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                    />
                    <div className="ratings-actions">
                      <button
                        type="button"
                        className="btn ratings-btn-sm"
                        disabled={isBusy}
                        onClick={() => saveEdit(review.id)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline ratings-btn-sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="ratings-comment">{review.comment}</p>
                )}

                {review.vendorReply && replyingId !== review.id && (
                  <div className="ratings-reply-box">
                    <strong>Vendor reply:</strong> {review.vendorReply}
                  </div>
                )}

                {replyingId === review.id && (
                  <div className="ratings-inline-form" onClick={(e) => e.stopPropagation()}>
                    <textarea
                      rows={2}
                      maxLength={300}
                      placeholder="Write a reply to this student..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <div className="ratings-actions">
                      <button
                        type="button"
                        className="btn ratings-btn-sm"
                        disabled={isBusy}
                        onClick={() => saveReply(review.id)}
                      >
                        Save reply
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline ratings-btn-sm"
                        onClick={() => setReplyingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {(isAuthor || isAdmin || canReply) && editingId !== review.id && (
                  <div className="ratings-actions" onClick={(e) => e.stopPropagation()}>
                    {isAuthor && (
                      <button
                        type="button"
                        className="ratings-text-btn"
                        disabled={isBusy}
                        onClick={() => startEdit(review)}
                      >
                        Edit
                      </button>
                    )}
                    {(isAuthor || isAdmin) && (
                      <button
                        type="button"
                        className="ratings-text-btn danger"
                        disabled={isBusy}
                        onClick={() => handleDelete(review.id)}
                      >
                        Delete
                      </button>
                    )}
                    {canReply && (
                      <button
                        type="button"
                        className="ratings-text-btn"
                        disabled={isBusy}
                        onClick={() => startReply(review)}
                      >
                        {review.vendorReply ? 'Edit reply' : 'Reply as Vendor'}
                      </button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default ReviewList
