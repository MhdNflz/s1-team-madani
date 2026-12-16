// Feature: Ratings and Reviews
// Owner: 2412093
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendors } from '../../hooks/useVendors.js'
import { Loading } from '../../components/Status.jsx'
import RatingStars from './RatingStars.jsx'
import ReviewForm from './ReviewForm.jsx'
import ReviewList from './ReviewList.jsx'
import { useReviews, useUserRole } from './useReviews.js'

function ReviewsPage() {
  const { user } = useAuth()
  const userRole = useUserRole(user)
  const { vendors } = useVendors()
  const [selectedVendor, setSelectedVendor] = useState('all')
  const { reviews, loading, error, isOffline, averageRating, reviewCount } = useReviews(
    selectedVendor === 'all' ? null : selectedVendor,
  )

  return (
    <section className="ratings-section">
      <div className="ratings-summary-bar">
        <div>
          <h2 className="section-title">Campus Shop Reviews</h2>
          <p className="muted">
            {reviewCount > 0 ? (
              <>
                <RatingStars value={averageRating} />{' '}
                <strong>{averageRating.toFixed(1)}</strong> across {reviewCount}{' '}
                {reviewCount === 1 ? 'review' : 'reviews'}
              </>
            ) : (
              'Share feedback on your favourite campus stalls.'
            )}
          </p>
        </div>
        {isOffline && (
          <span className="status closed" role="status">
            Offline mode (showing cached reviews)
          </span>
        )}
      </div>

      <div className="card ratings-filter-bar">
        <label htmlFor="reviews-shop-filter">Filter by shop:</label>
        <select
          id="reviews-shop-filter"
          value={selectedVendor}
          onChange={(e) => setSelectedVendor(e.target.value)}
        >
          <option value="all">All vendors</option>
          {vendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      <ReviewForm vendors={vendors} />

      {loading && reviews.length === 0 && <Loading />}
      {error && (
        <p className="muted" role="status">
          Showing cached data ({error})
        </p>
      )}

      <ReviewList
        reviews={reviews}
        currentUser={user}
        userRole={userRole}
        showVendorName={true}
      />
    </section>
  )
}

export default ReviewsPage
