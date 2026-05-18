import { useState } from 'react'
import './StarRating.css'

export default function StarRating({ rating, onChange, readonly = false }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= (hover || rating) ? 'filled' : ''} ${readonly ? 'readonly' : ''}`}
          onClick={() => !readonly && onChange && onChange(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
        >
          ★
        </span>
      ))}
      {!readonly && rating > 0 && (
        <span className="rating-value">{rating}/5</span>
      )}
    </div>
  )
}
