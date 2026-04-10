import { supabase } from '../../lib/supabaseClient'
import { getCurrentUserOrThrow } from './reviewPermissionService'

export async function getMyReviewByEventId(eventId) {
    const user = await getCurrentUserOrThrow()

    const { data, error } = await supabase
        .from('event_reviews')
        .select(`
            *,
            review_images:event_review_images (
                id,
                image_url,
                storage_path,
                file_name,
                sort_order
            )
        `)
        .eq('event_id', Number(eventId))
        .eq('user_id', user.id)
        .maybeSingle()

    if (error) throw error

    const sortedImages = (data?.review_images || []).sort(
        (a, b) => a.sort_order - b.sort_order
    )

    return data
        ? {
            ...data,
            review_images: sortedImages,
        }
        : null
}

export async function getReviewsByEventId(eventId) {
    const {
        data: { user },
    } = await supabase.auth.getUser()

    const currentUserId = user?.id ?? null

    const { data, error } = await supabase
        .from('event_reviews')
        .select(`
            *,
            profiles:user_id (
                id,
                name,
                nickname,
                avatar_url
            ),
            review_images:event_review_images (
                id,
                image_url,
                storage_path,
                file_name,
                sort_order
            )
        `)
        .eq('event_id', Number(eventId))
        .order('created_at', { ascending: false })

    if (error) throw error

    const rows = (data || []).map((item) => ({
        ...item,
        review_images: (item.review_images || []).sort(
            (a, b) => a.sort_order - b.sort_order
        ),
    }))

    return rows.filter((item) => item.user_id !== currentUserId)
}

export async function getCommunityReviews({
    search = '',
    sort = 'latest',
} = {}) {
    let query = supabase
        .from('event_reviews')
        .select(`
            *,
            events (
                id,
                event_name,
                start_at,
                venue,
                image_url
            ),
            profiles:user_id (
                id,
                name,
                nickname,
                avatar_url
            ),
            review_images:event_review_images (
                id,
                image_url,
                storage_path,
                file_name,
                sort_order
            )
        `)

    if (search && search.trim()) {
        query = query.ilike('events.event_name', `%${search.trim()}%`)
    }

    if (sort === 'popular') {
        query = query.order('view_count', { ascending: false })
    } else {
        query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) throw error

    return (data || []).map((item) => ({
        ...item,
        review_images: (item.review_images || []).sort(
            (a, b) => a.sort_order - b.sort_order
        ),
    }))
}

export async function getReviewDetail(reviewId) {
    const { data, error } = await supabase
        .from('event_reviews')
        .select(`
            *,
            events (
                id,
                event_name
            ),
            profiles:user_id (
                id,
                name,
                nickname,
                avatar_url
            ),
            review_images:event_review_images (
                id,
                image_url,
                storage_path,
                file_name,
                sort_order
            )
        `)
        .eq('id', Number(reviewId))
        .single()

    if (error) throw error

    const sortedImages = (data.review_images || []).sort(
        (a, b) => a.sort_order - b.sort_order
    )

    return {
        ...data,
        review_images: sortedImages,
    }
}

export async function incrementReviewViewCount(reviewId) {
    const { error } = await supabase.rpc('increment_event_review_view_count', {
        p_review_id: Number(reviewId),
    })

    if (error) throw error
}

export async function getReviewDetailWithViewIncrement(reviewId) {
    await incrementReviewViewCount(reviewId)

    const data = await getReviewDetail(reviewId)

    return {
        ...data,
        view_count: Number(data?.view_count || 0),
    }
}