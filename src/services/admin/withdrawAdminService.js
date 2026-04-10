// supabase import 경로는 현재 프로젝트의 실제 위치에 맞춰 주세요.
// 예: ../../lib/supabaseClient 또는 ../../supabaseClient
import { supabase } from '../../lib/supabaseClient'

function mapWithdrawRequest(row) {
    return {
        id: row.id,
        userId: row.user_id,
        email: row.email_snapshot || '',
        name: row.name_snapshot || '',
        phoneNumber: row.phone_number_snapshot || '',
        keepReviews: Boolean(row.keep_reviews),
        requestedAt: row.requested_at,
        deleteAfterAt: row.delete_after_at,
        blockedUntilAt: row.blocked_until_at,
        approvedAt: row.approved_at,
        processedAt: row.processed_at,
        status: row.status || 'REQUESTED',
        failReason: row.fail_reason || '',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    }
}

export async function getWithdrawRequestList() {
    const { data, error } = await supabase
        .from('user_withdraw_requests')
        .select(`
            id,
            user_id,
            email_snapshot,
            name_snapshot,
            phone_number_snapshot,
            keep_reviews,
            requested_at,
            delete_after_at,
            blocked_until_at,
            approved_at,
            processed_at,
            status,
            fail_reason,
            created_at,
            updated_at
        `)
        .order('requested_at', { ascending: false })

    if (error) {
        throw new Error(error.message || '탈퇴 신청 목록을 불러오지 못했습니다.')
    }

    return (data || []).map(mapWithdrawRequest)
}

export async function approveWithdrawRequest(requestId) {
    if (!requestId) {
        throw new Error('탈퇴 요청 ID가 없습니다.')
    }

    // 현재 Edge Function의 payload 키 이름을 정확히 모르는 상태라
    // requestId / withdrawRequestId 둘 다 함께 전달합니다.
    // 함수 내부에서 필요한 키만 사용하면 됩니다.
    const { data, error } = await supabase.functions.invoke('approve-withdraw', {
        body: {
            requestId,
            withdrawRequestId: requestId,
        },
    })

    if (error) {
        throw new Error(error.message || '탈퇴 승인 삭제 처리에 실패했습니다.')
    }

    if (data?.ok === false) {
        throw new Error(data.message || '탈퇴 승인 삭제 처리에 실패했습니다.')
    }

    return data
}