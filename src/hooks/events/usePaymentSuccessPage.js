import { useEffect, useState } from 'react'
import { confirmPaymentFromSearch } from '../../services/events/paymentResultService'

export default function usePaymentSuccessPage({ navigate, eventId }) {
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState('결제 승인 처리 중입니다...')
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        let timeoutId = null

        async function confirmPayment() {
            try {
                const params = await confirmPaymentFromSearch(window.location.search)

                setMessage('결제 승인 및 신청이 완료되었습니다.')

                timeoutId = window.setTimeout(() => {
                    navigate(`/events/${eventId}/apply/complete`, {
                        replace: true,
                        state: {
                            eventName: '대회',
                            isPaid: true,
                            amount: Number(params?.amount || 0),
                        },
                    })
                }, 1500)
            } catch (error) {
                console.error('payment confirm error:', error)
                setErrorMessage(error?.message || '결제 처리 오류')
            } finally {
                setLoading(false)
            }
        }

        confirmPayment()

        return () => {
            if (timeoutId) {
                window.clearTimeout(timeoutId)
            }
        }
    }, [navigate])

    return {
        loading,
        message,
        errorMessage,
    }
}