import {
    applyToEvent,
    preparePaymentOrder,
    updatePendingApplicationOption,
} from '../../services/events/applicationService'
import { isValidKoreanMobilePhone } from '../../services/common/phoneValidationService'

export default function useEventApplySubmit({
    eventId,
    navigate,
    event,
    myApplication,
    selectedFeeOptionId,
    phoneInput,
    isPhoneVerified,
    setErrorMessage,
    setSubmitting,
}) {
    async function handleNextAction() {
        try {
            setSubmitting(true)
            setErrorMessage('')

            if (!event) {
                setErrorMessage('대회 정보가 없습니다.')
                return
            }

            const trimmedPhone = phoneInput.trim()

            if (!trimmedPhone) {
                setErrorMessage('연락처를 입력해주세요.')
                return
            }

            if (!isValidKoreanMobilePhone(trimmedPhone)) {
                setErrorMessage('올바른 휴대폰 번호를 입력해주세요.')
                return
            }

            if (!isPhoneVerified) {
                setErrorMessage('휴대폰 인증을 완료해주세요.')
                return
            }

            if (myApplication?.status === 'APPLIED' || myApplication?.status === 'PAID') {
                setErrorMessage('이미 신청한 대회입니다.')
                return
            }

            if (myApplication?.status === 'PENDING_PAYMENT') {
                const hasOptions =
                    Array.isArray(event?.event_fee_options) &&
                    event.event_fee_options.length > 0

                let latestApplication = myApplication

                if (hasOptions) {
                    if (!selectedFeeOptionId) {
                        setErrorMessage('참가 옵션을 선택해주세요.')
                        return
                    }

                    const currentOptionId = String(myApplication.fee_option_id || '')
                    const nextOptionId = String(selectedFeeOptionId)

                    if (currentOptionId !== nextOptionId) {
                        const updateResult = await updatePendingApplicationOption(
                            myApplication.id,
                            Number(selectedFeeOptionId)
                        )

                        if (!updateResult?.ok) {
                            setErrorMessage(updateResult?.message || '옵션 변경 실패')
                            return
                        }

                        latestApplication = {
                            ...myApplication,
                            amount: Number(updateResult.amount || 0),
                            fee_option_id: updateResult.fee_option_id,
                            fee_option_name: updateResult.fee_option_name,
                            order_id: '',
                        }
                    }
                }

                const paymentOrder = await preparePaymentOrder(myApplication.id)

                navigate(`/events/${eventId}/payment`, {
                    state: {
                        eventName: event.event_name,
                        amount: Number(latestApplication.amount || event.entry_fee || 0),
                        applicationId: myApplication.id,
                        orderId: paymentOrder?.order_id || latestApplication.order_id || '',
                    },
                })
                return
            }

            const hasOptions = Array.isArray(event?.event_fee_options) && event.event_fee_options.length > 0

            if (hasOptions && !selectedFeeOptionId) {
                setErrorMessage('참가 옵션을 선택해주세요.')
                return
            }

            const result = await applyToEvent(
                Number(eventId),
                hasOptions ? Number(selectedFeeOptionId) : null
            )

            if (!result?.ok) {
                setErrorMessage(result?.message || '신청 실패')
                return
            }

            const selectedOption = event?.event_fee_options?.find(
                (o) => String(o.id) === String(selectedFeeOptionId)
            )

            const amount = selectedOption
                ? Number(selectedOption.price || 0)
                : Number(event.entry_fee || 0)

            if (amount > 0) {
                const applicationId = result?.application_id

                if (!applicationId) {
                    setErrorMessage('결제용 신청 정보가 없습니다.')
                    return
                }

                const paymentOrder = await preparePaymentOrder(applicationId)

                navigate(`/events/${eventId}/payment`, {
                    state: {
                        eventName: event.event_name,
                        amount,
                        applicationId,
                        orderId: paymentOrder?.order_id || '',
                    },
                })
                return
            }

            navigate(`/events/${eventId}/apply/complete`, {
                state: {
                    eventName: event.event_name,
                    isPaid: false,
                    amount: 0,
                },
            })
        } catch (error) {
            console.error(error)
            setErrorMessage(error.message || '오류가 발생했습니다.')
        } finally {
            setSubmitting(false)
        }
    }

    return {
        handleNextAction,
    }
}