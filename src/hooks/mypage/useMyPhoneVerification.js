import { useState } from 'react'
import { refreshMyProfileData } from '../../services/mypage/myPageService'
import { usePhoneVerification } from '../common'

export default function useMyPhoneVerification({
    navigate,
    setProfileData,
    setMessage,
}) {
    const [phoneModalOpen, setPhoneModalOpen] = useState(false)
    const [phoneModalError, setPhoneModalError] = useState('')

    const {
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        verificationMessage: phoneModalMessage,
        resetPhoneVerificationState,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
    } = usePhoneVerification({
        setOuterErrorMessage: setPhoneModalError,
        onVerifySuccess: async () => {
            const refreshed = await refreshMyProfileData()

            if (refreshed?.requiresLogin) {
                navigate('/login')
                return
            }

            setProfileData(refreshed.profileData)
            setMessage('전화번호가 인증 및 저장되었습니다.')
        },
    })

    const openPhoneModal = (profile) => {
        const currentPhone = profile?.phone_number || ''
        const currentVerified = Boolean(profile?.phone_verified)

        resetPhoneVerificationState({
            phoneNumber: currentPhone,
            verified: currentVerified,
            message: currentVerified ? '현재 승인된 번호입니다.' : '',
        })
        setPhoneModalError('')
        setPhoneModalOpen(true)
    }

    const closePhoneModal = () => {
        setPhoneModalOpen(false)
        setPhoneModalError('')
    }

    return {
        phoneModalOpen,
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        phoneModalMessage,
        phoneModalError,
        openPhoneModal,
        closePhoneModal,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
    }
}