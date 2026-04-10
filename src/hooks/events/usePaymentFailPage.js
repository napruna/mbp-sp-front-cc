import { useMemo } from 'react'
import { getPaymentFailParams } from '../../services/events/paymentResultService'

export default function usePaymentFailPage() {
    const { message, code } = useMemo(() => {
        return getPaymentFailParams(window.location.search)
    }, [])

    return {
        message,
        code,
    }
}