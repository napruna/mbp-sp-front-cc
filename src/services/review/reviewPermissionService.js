import { supabase } from '../../lib/supabaseClient'

export async function getCurrentUserOrThrow() {
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser()

    if (error) throw error
    if (!user) throw new Error('로그인이 필요합니다.')

    return user
}

export async function getCurrentUserOrNull() {
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser()

    if (error) throw error
    return user ?? null
}

export async function canWriteEventReview(eventId) {
    const user = await getCurrentUserOrNull()

    if (!user) {
        return {
            canWrite: false,
            reason: '로그인이 필요합니다.',
        }
    }

    const { data, error } = await supabase.rpc('can_write_event_review', {
        p_event_id: Number(eventId),
    })

    if (error) throw error

    return {
        canWrite: Boolean(data),
        reason: data
            ? ''
            : '후기 작성 권한이 없습니다. 신청한 대회인지 확인해주세요.',
    }
}

export async function assertCanWriteEventReview(eventId) {
    const result = await canWriteEventReview(eventId)

    if (!result.canWrite) {
        throw new Error(result.reason || '후기 작성 권한이 없습니다.')
    }

    return true
}