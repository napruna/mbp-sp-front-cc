import { supabase } from '../lib/supabaseClient'

const REVIEW_IMAGE_BUCKET = 'review-images'

export function getReviewImagePublicUrl(path) {
    if (!path) return ''

    const { data } = supabase.storage
        .from(REVIEW_IMAGE_BUCKET)
        .getPublicUrl(path)

    return data?.publicUrl || ''
}

export function createReviewImagePath({ userId, eventId, fileName }) {
    const safeFileName = `${Date.now()}-${fileName}`.replace(/\s+/g, '-')
    return `${userId}/${eventId}/${safeFileName}`
}

export { REVIEW_IMAGE_BUCKET }