import { useEffect, useState } from 'react'
import {
    canWriteEventReview,
    getMyReviewByEventId,
    getReviewsByEventId,
} from '../../services/review'

export default function useEventReviewSection({ eventId }) {
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [myReview, setMyReview] = useState(null)
    const [reviews, setReviews] = useState([])
    const [canWrite, setCanWrite] = useState(false)
    const [writeReason, setWriteReason] = useState('')

    useEffect(() => {
        let isMounted = true

        async function fetchReviews() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setErrorMessage('')
                }

                const [writeStatus, myReviewData, reviewList] = await Promise.all([
                    canWriteEventReview(eventId).catch(() => ({
                        canWrite: false,
                        reason: '',
                    })),
                    getMyReviewByEventId(eventId).catch(() => null),
                    getReviewsByEventId(eventId),
                ])

                if (!isMounted) return

                setCanWrite(Boolean(writeStatus?.canWrite))
                setWriteReason(writeStatus?.reason || '')
                setMyReview(myReviewData)
                setReviews(reviewList || [])
            } catch (error) {
                console.error('이벤트 후기 목록 조회 실패:', error)

                if (!isMounted) return

                setErrorMessage(
                    error.message || '후기 정보를 불러오지 못했습니다.'
                )
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        if (eventId) {
            fetchReviews()
        } else {
            setLoading(false)
            setErrorMessage('대회 정보가 없습니다.')
        }

        return () => {
            isMounted = false
        }
    }, [eventId])

    return {
        loading,
        errorMessage,
        myReview,
        reviews,
        canWrite,
        writeReason,
    }
}