import { useState } from 'react'
import {
    formatKoreanMobilePhone,
    isValidKoreanMobilePhone,
} from '../../services/common/phoneValidationService'
import {
    sendPhoneVerificationCode,
    verifyPhoneCode,
} from '../../services/common/phoneVerificationService'

export default function usePhoneVerification({
    initialPhoneNumber = '',
    initialVerified = false,
    initialMessage = '',
    onVerifySuccess,
    setOuterErrorMessage,
}) {
    const [phoneInput, setPhoneInput] = useState(initialPhoneNumber)
    const [verificationCode, setVerificationCode] = useState('')
    const [sendingCode, setSendingCode] = useState(false)
    const [verifyingCode, setVerifyingCode] = useState(false)
    const [isPhoneVerified, setIsPhoneVerified] = useState(initialVerified)
    const [verificationMessage, setVerificationMessage] = useState(initialMessage)

    function resetPhoneVerificationState({
        phoneNumber = '',
        verified = false,
        message = '',
    } = {}) {
        setPhoneInput(phoneNumber)
        setVerificationCode('')
        setIsPhoneVerified(verified)
        setVerificationMessage(message)
    }

    function clearOuterError() {
        if (setOuterErrorMessage) {
            setOuterErrorMessage('')
        }
    }

    function handleChangePhoneInput(e) {
        setPhoneInput(formatKoreanMobilePhone(e.target.value))
        setIsPhoneVerified(false)
        setVerificationMessage('')
        clearOuterError()
    }

    function handleChangeVerificationCode(e) {
        setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
        clearOuterError()
    }

    async function handleSendVerificationCode() {
        try {
            clearOuterError()
            setVerificationMessage('')

            if (!phoneInput.trim()) {
                if (setOuterErrorMessage) {
                    setOuterErrorMessage('전화번호를 입력해주세요.')
                }
                return
            }

            if (!isValidKoreanMobilePhone(phoneInput)) {
                if (setOuterErrorMessage) {
                    setOuterErrorMessage('올바른 휴대폰 번호를 입력해주세요.')
                }
                return
            }

            setSendingCode(true)

            const result = await sendPhoneVerificationCode(phoneInput)

            setIsPhoneVerified(false)
            setVerificationMessage(result?.message || '인증번호가 발송되었습니다.')
        } catch (error) {
            console.error('인증번호 발송 실패:', error)

            if (setOuterErrorMessage) {
                setOuterErrorMessage(error.message || '인증번호 발송에 실패했습니다.')
            }
        } finally {
            setSendingCode(false)
        }
    }

    async function handleVerifyCode() {
        try {
            clearOuterError()
            setVerificationMessage('')

            if (!phoneInput.trim()) {
                if (setOuterErrorMessage) {
                    setOuterErrorMessage('전화번호를 입력해주세요.')
                }
                return
            }

            if (!isValidKoreanMobilePhone(phoneInput)) {
                if (setOuterErrorMessage) {
                    setOuterErrorMessage('올바른 휴대폰 번호를 입력해주세요.')
                }
                return
            }

            if (!verificationCode.trim()) {
                if (setOuterErrorMessage) {
                    setOuterErrorMessage('인증번호를 입력해주세요.')
                }
                return
            }

            setVerifyingCode(true)

            const result = await verifyPhoneCode({
                phoneNumber: phoneInput,
                code: verificationCode,
            })

            const verifiedPhone =
                result?.profile?.phone_number || formatKoreanMobilePhone(phoneInput)

            setPhoneInput(verifiedPhone)
            setIsPhoneVerified(true)
            setVerificationMessage(result?.message || '휴대폰 인증이 완료되었습니다.')

            if (onVerifySuccess) {
                await onVerifySuccess({
                    result,
                    normalizedPhone: verifiedPhone,
                })
            }
        } catch (error) {
            console.error('휴대폰 인증 실패:', error)
            setIsPhoneVerified(false)

            if (setOuterErrorMessage) {
                setOuterErrorMessage(error.message || '인증번호 확인에 실패했습니다.')
            }
        } finally {
            setVerifyingCode(false)
        }
    }

    return {
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        verificationMessage,
        setPhoneInput,
        setVerificationCode,
        setIsPhoneVerified,
        setVerificationMessage,
        resetPhoneVerificationState,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
        isValidKoreanMobilePhone,
    }
}