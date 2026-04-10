// src/hooks/mypage/useWithdraw.js
import { useCallback, useState } from 'react'
import {
    requestWithdraw,
    signOutAfterWithdraw,
} from '../../services/mypage/withdrawService'

export function useWithdraw() {
    const [keepReviews, setKeepReviews] = useState(true)
    const [agreeNotice, setAgreeNotice] = useState(false)
    const [confirmText, setConfirmText] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')

    const isConfirmValid = confirmText.trim() === '탈퇴'
    const canSubmit = agreeNotice && isConfirmValid && !isSubmitting

    const submitWithdraw = useCallback(async () => {
        if (!agreeNotice) {
            setErrorMessage('안내 사항을 확인하고 동의해 주세요.')
            return { ok: false }
        }

        if (!isConfirmValid) {
            setErrorMessage('확인 문구에 정확히 "탈퇴"를 입력해 주세요.')
            return { ok: false }
        }

        setIsSubmitting(true)
        setErrorMessage('')
        setSuccessMessage('')

        try {
            const result = await requestWithdraw({ keepReviews })

            setSuccessMessage(
                result?.message || '탈퇴 신청이 완료되었습니다. 곧 로그아웃됩니다.'
            )

            await signOutAfterWithdraw()

            return {
                ok: true,
                data: result,
            }
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : '탈퇴 신청 중 오류가 발생했습니다.'
            )
            return { ok: false }
        } finally {
            setIsSubmitting(false)
        }
    }, [agreeNotice, isConfirmValid, keepReviews])

    return {
        keepReviews,
        setKeepReviews,
        agreeNotice,
        setAgreeNotice,
        confirmText,
        setConfirmText,
        isSubmitting,
        errorMessage,
        successMessage,
        canSubmit,
        submitWithdraw,
    }
}