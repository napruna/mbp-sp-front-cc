import { useEffect, useState } from 'react'
import MyReviewCard from './MyReviewCard'
import ReviewListItem from './ReviewListItem'
import {
    getMyReviewByEventId,
    getReviewsByEventId,
} from '../../services/reviewService'
import '../../styles/components/review/EventReviewTab.css'

export default function EventReviewTab({ eventId }) {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [myReview, setMyReview] = useState(null)
    const [reviews, setReviews] = useState([])

    useEffect(() => {
        let mounted = true

        async function fetchReviews() {
            try {
                setLoading(true)
                setError('')

                const [mine, others] = await Promise.all([
                    getMyReviewByEventId(eventId),
                    getReviewsByEventId(eventId),
                ])

                if (!mounted) return

                setMyReview(mine ?? null)
                setReviews(Array.isArray(others) ? others : [])
            } catch (fetchError) {
                console.error('후기 조회 실패:', fetchError)

                if (!mounted) return

                setMyReview(null)
                setReviews([])
                setError('후기 목록을 불러오지 못했습니다.')
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        if (!eventId) {
            setMyReview(null)
            setReviews([])
            setError('대회 정보가 없습니다.')
            setLoading(false)
            return
        }

        fetchReviews()

        return () => {
            mounted = false
        }
    }, [eventId])

    if (loading) {
        return (
            <div className="event-review-tab">
                <div className="event-review-tab__state" aria-live="polite">
                    불러오는 중...
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="event-review-tab">
                <div className="event-review-tab__state event-review-tab__state--error" aria-live="polite">
                    {error}
                </div>
            </div>
        )
    }

    return (
        <div className="event-review-tab">
            <section className="event-review-tab__section">
                <h3 className="event-review-tab__title">내 후기</h3>
                <MyReviewCard review={myReview} eventId={eventId} />
            </section>

            <div className="event-review-tab__divider" />

            <section className="event-review-tab__section">
                <h3 className="event-review-tab__title">관련 대회 후기</h3>

                {reviews.length === 0 ? (
                    <div className="event-review-tab__empty">
                        아직 등록된 후기가 없습니다.
                    </div>
                ) : (
                    <div className="event-review-tab__list">
                        {reviews.map((review) => (
                            <ReviewListItem
                                key={review?.id ?? `review-${Math.random()}`}
                                review={review}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}