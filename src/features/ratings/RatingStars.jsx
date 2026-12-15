// Feature: Ratings and Reviews
// Owner: 2412093

function RatingStars({ value = 0, interactive = false, onChange, size = 'md' }) {
  const rounded = Math.round(Number(value) || 0)
  const stars = [1, 2, 3, 4, 5]

  if (interactive) {
    return (
      <div className={`ratings-stars-input ratings-stars-${size}`} role="group" aria-label="Star rating">
        {stars.map((star) => {
          const active = star <= Number(value)
          return (
            <button
              key={star}
              type="button"
              className={`ratings-star-btn ${active ? 'active' : ''}`}
              aria-label={`Rate ${star} out of 5 stars`}
              aria-pressed={active}
              onClick={() => onChange?.(star)}
            >
              {active ? '★' : '☆'}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <span
      className={`ratings-stars ratings-stars-${size}`}
      aria-label={`${Number(value || 0).toFixed(1)} out of 5 stars`}
    >
      {stars.map((star) => (
        <span key={star} className={star <= rounded ? 'ratings-star filled' : 'ratings-star'}>
          {star <= rounded ? '★' : '☆'}
        </span>
      ))}
    </span>
  )
}

export default RatingStars
