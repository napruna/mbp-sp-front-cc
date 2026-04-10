import { useNavigate } from 'react-router-dom'
import '../../styles/components/review/MyReviewCard.css'

function formatDate(dateString) {
    if (!dateString) return '-'

    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
        return '-'
    }

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}.${month}.${day}`
}

function renderStars(rating) {
    const safeRating = Math.max(0, Math.min(5, Number(rating) || 0))
    return '★'.repeat(safeRating) + '☆'.repeat(5 - safeRating)
}

export default function MyReviewCard({ review, eventId }) {
    const navigate = useNavigate()

    function handleWriteOrEdit() {
        if (!eventId) return
        navigate(`/events/${eventId}/reviews/write`)
    }

    if (!review) {
        return (
            <div className="my-review-card my-review-card--empty">
                <div className="my-review-card__empty-text">
                    아직 작성한 후기가 없습니다.
                </div>

                <button
                    type="button"
                    className="my-review-card__button"
                    onClick={handleWriteOrEdit}
                    disabled={!eventId}
                >
                    후기 작성하기
                </button>
            </div>
        )
    }

    return (
        <button
            type="button"
            className="my-review-card"
            onClick={handleWriteOrEdit}
            aria-label="내 후기 수정하기"
            disabled={!eventId}
        >
            <div className="my-review-card__header">
                <div className="my-review-card__title">
                    {review.title || '제목 없음'}
                </div>
                <div className="my-review-card__rating">
                    {renderStars(review.rating)}
                </div>
            </div>

            <div className="my-review-card__content">
                {review.content || '내용이 없습니다.'}
            </div>

            <div className="my-review-card__meta">
                <span>{formatDate(review.updated_at || review.created_at)}</span>
                <span>좋아요 {Number(review.like_count) || 0}</span>
                <span>조회 {Number(review.view_count) || 0}</span>
            </div>

            <div className="my-review-card__hint">눌러서 수정하기</div>
        </button>
    )
}