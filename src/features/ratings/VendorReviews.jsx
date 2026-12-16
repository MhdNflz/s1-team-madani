// Feature: Ratings and Reviews
// Owner: 2412093
import { useAuth } from '../../hooks/useAuth.js'
import { Loading } from '../../components/Status.jsx'
import RatingStars from './RatingStars.jsx'
import ReviewForm from './ReviewForm.jsx'
import ReviewList from './ReviewList.jsx'
import { useReviews, useUserRole } from './useReviews.js'

function VendorReviews({ vendor }) {
  const { user } = useAuth()
  const userRole = useUserRole(user)
  const { reviews, loading, error, isOffline, averageRating, reviewCount } = useReviews(vendor.id)

  return (
    <section className="ratings-section">
      <div className="ratings-summary-bar">
        <div>
          <h3 className="section-title">Ratings &amp; Reviews</h3>
          <p className="muted">
            {reviewCount > 0 ? (
              <>
                <RatingStars value={averageRating} />{' '}
                <strong>{averageRating.toFixed(1)}</strong> ({reviewCount}{' '}
                {reviewCount === 1 ? 'review' : 'reviews'})
              </>
            ) : (
              'No reviews yet — be the first to rate this shop!'
            )}
          </p>
        </div>
        {isOffline && (
          <span className="status closed" role="status">
            Offline mode (showing cached reviews)
          </span>
        )}
      </div>

      <ReviewForm vendorId={vendor.id} vendorName={vendor.name} />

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
        showVendorName={false}
      />
    </section>
  )
}

export default VendorReviews
