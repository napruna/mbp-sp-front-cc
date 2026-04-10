import { useEffect, useState } from 'react'
import { getEventApplyPageData } from '../../services/events/applicationService'
import { usePhoneVerification } from '../common'

export default function useEventApplyData({ eventId, navigate, location }) {
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    const [event, setEvent] = useState(null)
    const [myApplication, setMyApplication] = useState(null)

    const {
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        verificationMessage,
        resetPhoneVerificationState,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
    } = usePhoneVerification({
        setOuterErrorMessage: setErrorMessage,
    })

    useEffect(() => {
        fetchPageData()
    }, [eventId])

    async function fetchPageData() {
        try {
            setLoading(true)
            setErrorMessage('')

            const result = await getEventApplyPageData(Number(eventId))

            if (result?.requiresLogin) {
                navigate('/login', {
                    state: {
                        redirectTo: location?.pathname || `/events/${eventId}/apply`,
                    },
                })
                return
            }

            setEvent(result.event)
            setMyApplication(result.myApplication)

            resetPhoneVerificationState({
                phoneNumber: result.profile?.phone_number || '',
                verified: Boolean(result.profile?.phone_verified),
                message: result.profile?.phone_verified ? '현재 승인된 번호입니다.' : '',
            })
        } catch (error) {
            console.error(error)
            setErrorMessage('신청 정보를 불러오는 중 오류가 발생했습니다.')
        } finally {
            setLoading(false)
        }
    }

    return {
        loading,
        errorMessage,
        setErrorMessage,
        event,
        myApplication,
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        verificationMessage,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
    }
}