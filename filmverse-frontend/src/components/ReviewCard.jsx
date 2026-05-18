import moment from 'moment'
import StarRating from './StarRating'
import './ReviewCard.css'

export default function ReviewCard({ review }) {
  return (
    <div className="review-card">
      <div className="review-header">
        <span className="review-user">@{review.user_username}</span>
        <StarRating rating={review.rating} readonly />
      </div>
      {review.comment && (
        <p className="review-comment">{review.comment}</p>
      )}
      <span className="review-date">
        {moment(review.created_at).format('DD/MM/YYYY')}
      </span>
    </div>
  )
}
