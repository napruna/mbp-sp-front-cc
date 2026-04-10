import { ArrowLeft, ThumbsUp } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useReviewDetailPage } from '../../hooks/review'
import '../../styles/pages/review/ReviewDetailPage.css'

function formatDate(value) {
    if (!value) return ''
    const date = new Date(value)

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}.${month}.${day}`
}

function renderStars(rating) {
    return '★'.repeat(Number(rating || 0))
}

export default function ReviewDetailPage() {
    const navigate = useNavigate()
    const { reviewId } = useParams()

    const {
        loading,
        submittingLike,
        errorMessage,
        review,
        liked,
        isOwner,
        handleToggleLike,
        handleGoBack,
        handleGoEvent,
        handleGoEdit,
        handleDeleteReview,
    } = useReviewDetailPage({
        reviewId,
        navigate,
    })

    if (loading) {
        return (
            <div className="review-detail-page">
                <div className="review-detail-page__container">
                    <div className="empty-state">불러오는 중...</div>
                </div>
            </div>
        )
    }

    if (!review) {
        return (
            <div className="review-detail-page">
                <div className="review-detail-page__container">
                    <div className="empty-state">
                        {errorMessage || '후기를 찾을 수 없습니다.'}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="review-detail-page">
            <div className="review-detail-page__container">
                <button
                    type="button"
                    className="review-detail-page__back"
                    onClick={handleGoBack}
                    aria-label="뒤로가기"
                >
                    <ArrowLeft size={22} />
                </button>

                <div className="review-detail-card">
                    <div className="review-detail-card__event-name">
                        {review.events?.event_name || '대회 후기'}
                    </div>

                    <h1 className="review-detail-card__title">{review.title}</h1>

                    <div className="review-detail-card__rating">
                        {renderStars(review.rating)}
                    </div>

                    <div className="review-detail-card__meta">
                        <span>
                            {review.profiles?.nickname ||
                                review.profiles?.name ||
                                '익명'}
                        </span>
                        <span>{formatDate(review.created_at)}</span>
                        <span>조회 {review.view_count || 0}</span>
                        <span>좋아요 {review.like_count || 0}</span>
                    </div>

                    {review.review_images?.length > 0 && (
                        <div className="review-detail-card__image-wrap">
                            <img
                                src={review.review_images[0].image_url}
                                alt={review.review_images[0].file_name || '후기 이미지'}
                                className="review-detail-card__image"
                            />
                        </div>
                    )}

                    <div className="review-detail-card__content">
                        {review.content}
                    </div>

                    {errorMessage && (
                        <p className="review-detail-card__error">{errorMessage}</p>
                    )}

                    <div className="review-detail-card__actions">
                        <button
                            type="button"
                            className="review-detail-card__outline-btn"
                            onClick={handleGoEvent}
                        >
                            대회 상세 보기
                        </button>

                        <button
                            type="button"
                            className={`review-detail-card__like-btn ${liked ? 'is-active' : ''
                                }`}
                            disabled={submittingLike}
                            onClick={handleToggleLike}
                        >
                            <ThumbsUp size={16} />
                            <span>
                                {submittingLike
                                    ? '처리 중...'
                                    : liked
                                        ? '좋아요 취소'
                                        : '좋아요'}
                            </span>
                        </button>
                    </div>

                    {isOwner ? (
                        <div className="review-detail-card__owner-actions">
                            <button
                                type="button"
                                className="review-detail-card__ghost-btn"
                                onClick={handleGoEdit}
                            >
                                수정
                            </button>

                            <button
                                type="button"
                                className="review-detail-card__danger-btn"
                                onClick={handleDeleteReview}
                            >
                                삭제
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    )
}