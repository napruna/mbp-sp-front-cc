import { useNavigate } from 'react-router-dom'
import '../../styles/components/review/ReviewListItem.css'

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

export default function ReviewListItem({ review = {}, showEventName = false }) {
    const navigate = useNavigate()

    function handleClick() {
        if (!review?.id) return
        navigate(`/reviews/${review.id}`)
    }

    return (
        <button
            type="button"
            className="review-list-item"
            onClick={handleClick}
            disabled={!review?.id}
            aria-label={`${review?.title || '후기'} 상세 보기`}
        >
            <div className="review-list-item__top">
                <div className="review-list-item__title">
                    {review?.title || '제목 없음'}
                </div>
                <div className="review-list-item__rating">
                    {renderStars(review?.rating)}
                </div>
            </div>

            {showEventName && (
                <div className="review-list-item__event">
                    {review?.events?.event_name || '대회명 없음'}
                </div>
            )}

            <div className="review-list-item__content">
                {review?.content || '내용이 없습니다.'}
            </div>

            <div className="review-list-item__meta">
                <span>{review?.profiles?.name || '익명'}</span>
                <span>{formatDate(review?.created_at)}</span>
                <span>조회 {Number(review?.view_count) || 0}</span>
                <span>좋아요 {Number(review?.like_count) || 0}</span>
            </div>
        </button>
    )
}