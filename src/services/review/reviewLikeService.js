import { supabase } from '../../lib/supabaseClient'
import { getCurrentUserOrNull } from './reviewPermissionService'

export async function getMyReviewLike(reviewId) {
    const user = await getCurrentUserOrNull()

    if (!user) {
        return {
            liked: false,
            likeId: null,
        }
    }

    const { data, error } = await supabase
        .from('event_review_likes')
        .select('id')
        .eq('review_id', Number(reviewId))
        .eq('user_id', user.id)
        .maybeSingle()

    if (error) throw error

    return {
        liked: Boolean(data),
        likeId: data?.id ?? null,
    }
}

export async function likeReview(reviewId) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('로그인이 필요합니다.')

    const { error } = await supabase.from('event_review_likes').insert({
        review_id: Number(reviewId),
        user_id: user.id,
    })

    if (error) throw error
}

export async function unlikeReview(reviewId) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('로그인이 필요합니다.')

    const { error } = await supabase
        .from('event_review_likes')
        .delete()
        .eq('review_id', Number(reviewId))
        .eq('user_id', user.id)

    if (error) throw error
}

export async function toggleReviewLike(reviewId, liked) {
    if (liked) {
        await unlikeReview(reviewId)
        return { liked: false }
    }

    await likeReview(reviewId)
    return { liked: true }
}