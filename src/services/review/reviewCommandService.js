import { supabase } from '../../lib/supabaseClient'
import { IMAGE_UPLOAD_CONFIG } from '../../config/uploadFileConfig'
import { resizeImageFile } from '../../utils/imageResize'
import {
    REVIEW_IMAGE_BUCKET,
    createReviewImagePath,
    getReviewImagePublicUrl,
} from '../../utils/reviewImage'
import {
    assertCanWriteEventReview,
    getCurrentUserOrThrow,
} from './reviewPermissionService'
import { getMyReviewByEventId } from './reviewQueryService'

function toFriendlyReviewError(error) {
    if (!error) {
        return new Error('후기 저장 중 오류가 발생했습니다.')
    }

    if (error.code === '42501') {
        return new Error(
            '후기 작성 권한이 없습니다. 신청한 대회인지 다시 확인해주세요.'
        )
    }

    if (error.code === '23505') {
        return new Error(
            '이미 이 대회에 작성한 후기가 있습니다. 기존 후기를 수정해주세요.'
        )
    }

    return error instanceof Error
        ? error
        : new Error(error.message || '후기 저장 중 오류가 발생했습니다.')
}

async function uploadReviewImages({ userId, eventId, reviewId, imageFiles }) {
    const uploadedRows = []

    for (let i = 0; i < imageFiles.length; i += 1) {
        const file = imageFiles[i]
        const storagePath = createReviewImagePath({
            userId,
            eventId,
            fileName: file.name,
        })

        const resizedFile = await resizeImageFile(file, IMAGE_UPLOAD_CONFIG.review)

        const { error: uploadError } = await supabase.storage
            .from(REVIEW_IMAGE_BUCKET)
            .upload(storagePath, resizedFile, {
                cacheControl: '3600',
                upsert: false,
            })

        if (uploadError) throw uploadError

        const publicUrl = getReviewImagePublicUrl(storagePath)

        uploadedRows.push({
            review_id: reviewId,
            image_url: publicUrl,
            storage_path: storagePath,
            file_name: file.name,
            sort_order: i,
        })
    }

    if (uploadedRows.length > 0) {
        const { error: insertError } = await supabase
            .from('event_review_images')
            .insert(uploadedRows)

        if (insertError) throw insertError
    }
}

async function deleteExistingReviewImages(reviewId) {
    const { data: oldImages, error: readError } = await supabase
        .from('event_review_images')
        .select('id, storage_path')
        .eq('review_id', reviewId)

    if (readError) throw readError

    const paths = (oldImages || [])
        .map((item) => item.storage_path)
        .filter(Boolean)

    if (paths.length > 0) {
        const { error: storageDeleteError } = await supabase.storage
            .from(REVIEW_IMAGE_BUCKET)
            .remove(paths)

        if (storageDeleteError) throw storageDeleteError
    }

    const { error: dbDeleteError } = await supabase
        .from('event_review_images')
        .delete()
        .eq('review_id', reviewId)

    if (dbDeleteError) throw dbDeleteError
}

export async function saveReview({
    eventId,
    title,
    content,
    rating,
    imageFiles = [],
}) {
    try {
        const user = await getCurrentUserOrThrow()

        await assertCanWriteEventReview(eventId)

        const existingReview = await getMyReviewByEventId(eventId)

        let reviewId = existingReview?.id

        if (existingReview) {
            const { error: updateError } = await supabase
                .from('event_reviews')
                .update({
                    title,
                    content,
                    rating,
                })
                .eq('id', existingReview.id)

            if (updateError) throw updateError

            reviewId = existingReview.id

            if (imageFiles.length > 0) {
                await deleteExistingReviewImages(reviewId)

                await uploadReviewImages({
                    userId: user.id,
                    eventId: Number(eventId),
                    reviewId,
                    imageFiles,
                })
            }
        } else {
            const { data: insertedReview, error: insertError } = await supabase
                .from('event_reviews')
                .insert({
                    event_id: Number(eventId),
                    user_id: user.id,
                    title,
                    content,
                    rating,
                })
                .select()
                .single()

            if (insertError) throw insertError

            reviewId = insertedReview.id

            if (imageFiles.length > 0) {
                await uploadReviewImages({
                    userId: user.id,
                    eventId: Number(eventId),
                    reviewId,
                    imageFiles,
                })
            }
        }

        return reviewId
    } catch (error) {
        throw toFriendlyReviewError(error)
    }
}

export function validateReviewImageFiles(files) {
    const safeFiles = Array.isArray(files) ? files : []

    if (safeFiles.length === 0) {
        return {
            isValid: true,
            message: '',
            files: [],
        }
    }

    const onlyOne = safeFiles.slice(0, 1)

    const invalidType = onlyOne.some((file) => !file.type.startsWith('image/'))
    if (invalidType) {
        return {
            isValid: false,
            message: '이미지 파일만 업로드할 수 있습니다.',
            files: [],
        }
    }

    const maxFileSizeMB = IMAGE_UPLOAD_CONFIG.review.maxFileSizeMB
    const hasLargeFile = onlyOne.some(
        (file) => file.size > maxFileSizeMB * 1024 * 1024
    )

    if (hasLargeFile) {
        return {
            isValid: false,
            message: `이미지는 ${maxFileSizeMB}MB 이하만 업로드할 수 있습니다.`,
            files: [],
        }
    }

    return {
        isValid: true,
        message: '',
        files: onlyOne,
    }
}

export async function deleteReview(reviewId) {
    const user = await getCurrentUserOrThrow()

    const { data: review, error: readError } = await supabase
        .from('event_reviews')
        .select('id, user_id')
        .eq('id', Number(reviewId))
        .single()

    if (readError) throw readError

    if (!review || review.user_id !== user.id) {
        throw new Error('본인이 작성한 후기만 삭제할 수 있습니다.')
    }

    const { data: images, error: imageReadError } = await supabase
        .from('event_review_images')
        .select('storage_path')
        .eq('review_id', Number(reviewId))

    if (imageReadError) throw imageReadError

    const paths = (images || [])
        .map((item) => item.storage_path)
        .filter(Boolean)

    if (paths.length > 0) {
        const { error: storageDeleteError } = await supabase.storage
            .from(REVIEW_IMAGE_BUCKET)
            .remove(paths)

        if (storageDeleteError) throw storageDeleteError
    }

    const { error: deleteError } = await supabase
        .from('event_reviews')
        .delete()
        .eq('id', Number(reviewId))

    if (deleteError) throw deleteError
}