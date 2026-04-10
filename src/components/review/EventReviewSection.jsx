import { useNavigate } from 'react-router-dom'
import { useEventReviewSection } from '../../hooks/review'

export default function EventReviewSection({ eventId }) {
    const navigate = useNavigate()

    const {
        loading,
        errorMessage,
        myReview,
        reviews,
        canWrite,
        writeReason,
    } = useEventReviewSection({ eventId })

    if (loading) {
        return <div className="empty-state">후기 불러오는 중...</div>
    }

    return (
        <div className="event-review-section">
            <div className="event-review-section__header">
                <h3 className="event-review-section__title">후기</h3>

                {myReview ? (
                    <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() =>
                            navigate(`/events/${eventId}/reviews/write`)
                        }
                    >
                        내 후기 수정
                    </button>
                ) : canWrite ? (
                    <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() =>
                            navigate(`/events/${eventId}/reviews/write`)
                        }
                    >
                        후기 작성
                    </button>
                ) : null}
            </div>

            {!myReview && !canWrite && writeReason && (
                <p className="event-review-section__help">{writeReason}</p>
            )}

            {errorMessage && <p className="form-error">{errorMessage}</p>}

            {myReview && (
                <div className="event-review-section__my-review card">
                    <div className="event-review-section__badge">내 후기</div>
                    <h4>{myReview.title}</h4>
                    <p>평점 {myReview.rating}점</p>
                    <p>{myReview.content}</p>

                    {myReview.review_images?.length > 0 && (
                        <div className="event-review-section__images">
                            {myReview.review_images.map((image) => (
                                <img
                                    key={image.id}
                                    src={image.image_url}
                                    alt={image.file_name || '후기 이미지'}
                                    className="event-review-section__image"
                                />
                            ))}
                        </div>
                    )}

                    <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => navigate(`/reviews/${myReview.id}`)}
                    >
                        상세보기
                    </button>
                </div>
            )}

            {reviews.length === 0 ? (
                !myReview && (
                    <div className="empty-state">등록된 후기가 없습니다.</div>
                )
            ) : (
                <div className="event-review-section__list">
                    {reviews.map((review) => (
                        <div key={review.id} className="event-review-section__item card">
                            <h4>{review.title}</h4>
                            <p>
                                {review.profiles?.nickname ||
                                    review.profiles?.name ||
                                    '작성자'}
                            </p>
                            <p>평점 {review.rating}점</p>
                            <p>{review.content}</p>

                            {review.review_images?.length > 0 && (
                                <div className="event-review-section__images">
                                    {review.review_images.map((image) => (
                                        <img
                                            key={image.id}
                                            src={image.image_url}
                                            alt={image.file_name || '후기 이미지'}
                                            className="event-review-section__image"
                                        />
                                    ))}
                                </div>
                            )}

                            <button
                                type="button"
                                className="btn btn--secondary"
                                onClick={() => navigate(`/reviews/${review.id}`)}
                            >
                                상세보기
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}