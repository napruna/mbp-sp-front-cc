import { supabase } from '../../lib/supabaseClient'

/**
 * 문자 인증 API 호출 전용 파일
 *
 * 이 파일은 휴대폰 인증 서버(EC2 Node 서버)와 통신합니다.
 * 전화번호 문자열 포맷/검증은 phoneValidationService.js에서 처리하고,
 * 여기서는 "발송" / "확인" 요청만 담당합니다.
 */

const SMS_API_BASE_URL = import.meta.env.VITE_SMS_API_BASE_URL

async function getAccessTokenOrThrow() {
    const {
        data: { session },
        error,
    } = await supabase.auth.getSession()

    if (error) {
        throw error
    }

    const accessToken = session?.access_token

    if (!accessToken) {
        throw new Error('로그인이 필요합니다.')
    }

    return accessToken
}

/**
 * 인증번호 발송
 */
export async function sendPhoneVerificationCode(phoneNumber) {
    const accessToken = await getAccessTokenOrThrow()

    const res = await fetch(
        `${SMS_API_BASE_URL}/api/sms/send-code`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ phoneNumber }),
        }
    )

    const data = await res.json().catch(() => null)

    if (!res.ok) {
        throw new Error(data?.error || '인증번호 발송 실패')
    }

    return data
}

/**
 * 인증번호 확인
 */
export async function verifyPhoneCode({ phoneNumber, code }) {
    const accessToken = await getAccessTokenOrThrow()

    const res = await fetch(
        `${SMS_API_BASE_URL}/api/sms/verify-code`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ phoneNumber, code }),
        }
    )

    const data = await res.json().catch(() => null)

    if (!res.ok) {
        throw new Error(data?.error || '인증번호 확인 실패')
    }

    return data
}