import { useEffect, useMemo, useRef, useState } from 'react'
import {
    canWriteEventReview,
    getMyReviewByEventId,
    saveReview,
    validateReviewImageFiles,
} from '../../services/review'

export default function useReviewEditorPage({ eventId, navigate }) {
    const fileInputRef = useRef(null)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [rating, setRating] = useState(5)
    const [errorMessage, setErrorMessage] = useState('')
    const [selectedFiles, setSelectedFiles] = useState([])
    const [existingImages, setExistingImages] = useState([])

    useEffect(() => {
        let isMounted = true

        async function fetchMyReview() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setErrorMessage('')
                }

                const writeStatus = await canWriteEventReview(eventId)

                if (!isMounted) return

                if (!writeStatus.canWrite) {
                    throw new Error(
                        writeStatus.reason || '후기 작성 권한이 없습니다.'
                    )
                }

                const review = await getMyReviewByEventId(eventId)

                if (!isMounted) return

                if (review) {
                    setTitle(review.title || '')
                    setContent(review.content || '')
                    setRating(review.rating || 5)
                    setExistingImages(review.review_images || [])
                } else {
                    setTitle('')
                    setContent('')
                    setRating(5)
                    setExistingImages([])
                }
            } catch (error) {
                console.error('내 후기 조회 실패:', error)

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
            fetchMyReview()
        } else {
            setLoading(false)
            setErrorMessage('대회 정보가 없습니다.')
        }

        return () => {
            isMounted = false
        }
    }, [eventId])

    const previewUrls = useMemo(() => {
        return selectedFiles.map((file) => ({
            name: file.name,
            url: URL.createObjectURL(file),
        }))
    }, [selectedFiles])

    useEffect(() => {
        return () => {
            previewUrls.forEach((item) => URL.revokeObjectURL(item.url))
        }
    }, [previewUrls])

    function handleFileChange(e) {
        const files = Array.from(e.target.files || [])
        const validation = validateReviewImageFiles(files)

        if (!validation.isValid) {
            setErrorMessage(validation.message)
            setSelectedFiles([])
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
            return
        }

        setSelectedFiles(validation.files)
        setErrorMessage('')
    }

    function handleRemoveSelectedImage() {
        setSelectedFiles([])
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setErrorMessage('')

        if (!eventId) {
            setErrorMessage('대회 정보가 없습니다.')
            return
        }

        if (!title.trim()) {
            setErrorMessage('제목을 입력해주세요.')
            return
        }

        if (!content.trim()) {
            setErrorMessage('내용을 입력해주세요.')
            return
        }

        try {
            setSaving(true)

            await saveReview({
                eventId: Number(eventId),
                title: title.trim(),
                content: content.trim(),
                rating: Number(rating),
                imageFiles: selectedFiles,
            })

            alert('후기가 저장되었습니다.')
            navigate(`/events/${eventId}`)
        } catch (error) {
            console.error('후기 저장 실패:', error)
            setErrorMessage(error.message || '후기 저장에 실패했습니다.')
        } finally {
            setSaving(false)
        }
    }

    return {
        fileInputRef,
        loading,
        saving,
        title,
        setTitle,
        content,
        setContent,
        rating,
        setRating,
        errorMessage,
        selectedFiles,
        existingImages,
        previewUrls,
        handleFileChange,
        handleRemoveSelectedImage,
        handleSubmit,
    }
}