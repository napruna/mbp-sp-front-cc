// src/services/mypage/withdrawService.js

// 아래 import 경로는 현재 프로젝트의 supabase client 파일 경로에 맞게 조정하세요.
// 예시 후보:
// import { supabase } from '../../lib/supabaseClient'
// import { supabase } from '../../supabaseClient'
import { supabase } from '../../lib/supabaseClient'

export async function requestWithdraw({ keepReviews }) {
    const { data, error } = await supabase.functions.invoke('request-withdraw', {
        body: {
            keepReviews,
        },
    })

    if (error) {
        throw new Error(error.message || '탈퇴 신청 중 오류가 발생했습니다.')
    }

    if (!data?.ok) {
        throw new Error(data?.message || '탈퇴 신청에 실패했습니다.')
    }

    return data
}

export async function signOutAfterWithdraw() {
    const { error } = await supabase.auth.signOut()

    if (error) {
        throw new Error(error.message || '로그아웃 처리 중 오류가 발생했습니다.')
    }

    return true
}