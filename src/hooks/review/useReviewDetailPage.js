import { useCallback, useEffect, useState } from 'react'
import {
    deleteReview,
    getCurrentUserOrNull,
    getMyReviewLike,
    getReviewDetailWithViewIncrement,
    toggleReviewLike,
} from '../../services/review'

export default function useReviewDetailPage({ reviewId, navigate }) {
    const [loading, setLoading] = useState(true)
    const [submittingLike, setSubmittingLike] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [review, setReview] = useState(null)
    const [liked, setLiked] = useState(false)
    const [isOwner, setIsOwner] = useState(false)

    const fetchDetail = useCallback(async () => {
        if (!reviewId) {
            setErrorMessage('후기 정보가 없습니다.')
            setLoading(false)
            return
        }

        try {
            setLoading(true)
            setErrorMessage('')

            const [reviewData, likeData, user] = await Promise.all([
                getReviewDetailWithViewIncrement(reviewId),
                getMyReviewLike(reviewId),
                getCurrentUserOrNull(),
            ])

            setReview(reviewData)
            setLiked(Boolean(likeData?.liked))
            setIsOwner(Boolean(user && reviewData?.user_id === user.id))
        } catch (error) {
            console.error('후기 상세 조회 실패:', error)
            setErrorMessage(error.message || '후기 정보를 불러오지 못했습니다.')
        } finally {
            setLoading(false)
        }
    }, [reviewId])

    useEffect(() => {
        fetchDetail()
    }, [fetchDetail])

    async function handleToggleLike() {
        if (!review) return

        try {
            setSubmittingLike(true)
            setErrorMessage('')

            const result = await toggleReviewLike(review.id, liked)

            setLiked(result.liked)
            setReview((prev) =>
                prev
                    ? {
                        ...prev,
                        like_count: Math.max(
                            0,
                            Number(prev.like_count || 0) + (result.liked ? 1 : -1)
                        ),
                    }
                    : prev
            )
        } catch (error) {
            console.error('후기 좋아요 처리 실패:', error)
            setErrorMessage(error.message || '좋아요 처리에 실패했습니다.')
        } finally {
            setSubmittingLike(false)
        }
    }

    function handleGoBack() {
        navigate(-1)
    }

    function handleGoEvent() {
        if (!review?.events?.id) return
        navigate(`/events/${review.events.id}`)
    }

    function handleGoEdit() {
        if (!review?.event_id) return
        navigate(`/events/${review.event_id}/reviews/write`)
    }

    async function handleDeleteReview() {
        if (!review?.id) return

        const confirmed = window.confirm('이 후기를 삭제하시겠습니까?')
        if (!confirmed) return

        try {
            setErrorMessage('')
            await deleteReview(review.id)
            alert('후기가 삭제되었습니다.')
            navigate('/community')
        } catch (error) {
            console.error('후기 삭제 실패:', error)
            setErrorMessage(error.message || '후기 삭제에 실패했습니다.')
        }
    }

    return {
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
        refetchReviewDetail: fetchDetail,
    }
}