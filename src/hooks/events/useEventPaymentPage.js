import { useEffect, useMemo, useRef, useState } from 'react'
import {
    getEventPaymentPageData,
    getPaymentCustomerKey,
    getPaymentWidgetIds,
    validatePaymentWidgetParams,
} from '../../services/events/paymentService'

function wait(ms) {
    return new Promise((resolve) => {
        window.setTimeout(resolve, ms)
    })
}

async function waitForTossPayments({
    timeoutMs = 3000,
    intervalMs = 200,
} = {}) {
    const startedAt = Date.now()

    while (Date.now() - startedAt < timeoutMs) {
        if (window.TossPayments) {
            return window.TossPayments
        }

        await wait(intervalMs)
    }

    throw new Error('토스 SDK가 아직 로드되지 않았습니다. 잠시 후 다시 시도해주세요.')
}

export default function useEventPaymentPage({
    eventId,
    locationState,
    navigate,
}) {
    const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY

    const widgetsRef = useRef(null)
    const paymentMethodWidgetRef = useRef(null)
    const agreementWidgetRef = useRef(null)

    const [paymentInfo, setPaymentInfo] = useState({
        eventName: '대회',
        amount: 0,
        applicationId: null,
        orderId: '',
        paymentStatus: '',
    })

    const [pageLoading, setPageLoading] = useState(true)
    const [widgetLoading, setWidgetLoading] = useState(false)
    const [widgetReady, setWidgetReady] = useState(false)
    const [initError, setInitError] = useState('')
    const [widgetRetryKey, setWidgetRetryKey] = useState(0)

    const customerKey = useMemo(() => {
        return getPaymentCustomerKey(paymentInfo.applicationId)
    }, [paymentInfo.applicationId])

    const { paymentMethodId, agreementId } = useMemo(() => {
        return getPaymentWidgetIds(paymentInfo.orderId)
    }, [paymentInfo.orderId])

    useEffect(() => {
        let cancelled = false

        async function fetchPaymentInfo() {
            try {
                setPageLoading(true)
                setInitError('')

                const data = await getEventPaymentPageData(eventId, locationState)

                if (cancelled) return

                if (data.paymentStatus === 'PAID' || data.paymentStatus === 'APPLIED') {
                    navigate(`/events/${eventId}/apply/complete`, {
                        replace: true,
                        state: {
                            eventName: data.eventName,
                            isPaid: data.amount > 0,
                            amount: data.amount,
                        },
                    })
                    return
                }

                if (data.paymentStatus && data.paymentStatus !== 'PENDING_PAYMENT') {
                    throw new Error('현재 결제를 진행할 수 없는 신청 상태입니다.')
                }

                setPaymentInfo(data)
            } catch (error) {
                console.error(error)
                if (!cancelled) {
                    setInitError(error?.message || '결제 정보를 불러오는 중 오류가 발생했습니다.')
                }
            } finally {
                if (!cancelled) {
                    setPageLoading(false)
                }
            }
        }

        fetchPaymentInfo()

        return () => {
            cancelled = true
        }
    }, [eventId, locationState, navigate])

    useEffect(() => {
        let cancelled = false

        async function initWidget() {
            try {
                if (pageLoading) return
                if (!paymentInfo.orderId) return

                setWidgetLoading(true)
                setWidgetReady(false)
                setInitError('')

                validatePaymentWidgetParams({
                    clientKey,
                    orderId: paymentInfo.orderId,
                })

                try {
                    paymentMethodWidgetRef.current?.destroy?.()
                    agreementWidgetRef.current?.destroy?.()
                } catch (e) {
                    console.warn('기존 결제 위젯 정리 중 경고:', e)
                }

                paymentMethodWidgetRef.current = null
                agreementWidgetRef.current = null
                widgetsRef.current = null

                const paymentMethodEl = document.getElementById(paymentMethodId)
                const agreementEl = document.getElementById(agreementId)

                if (paymentMethodEl) paymentMethodEl.innerHTML = ''
                if (agreementEl) agreementEl.innerHTML = ''

                const TossPayments = await waitForTossPayments({
                    timeoutMs: 3000,
                    intervalMs: 200,
                })

                if (cancelled) return

                const tossPayments = TossPayments(clientKey)
                const widgets = tossPayments.widgets({
                    customerKey,
                })

                if (cancelled) return

                widgetsRef.current = widgets

                await widgets.setAmount({
                    currency: 'KRW',
                    value: Number(paymentInfo.amount || 0),
                })

                if (cancelled) return

                paymentMethodWidgetRef.current = await widgets.renderPaymentMethods({
                    selector: `#${paymentMethodId}`,
                    variantKey: 'DEFAULT',
                })

                if (cancelled) return

                agreementWidgetRef.current = await widgets.renderAgreement({
                    selector: `#${agreementId}`,
                    variantKey: 'DEFAULT',
                })

                if (cancelled) return

                setWidgetReady(true)
            } catch (error) {
                console.error(error)
                if (!cancelled) {
                    setInitError(error?.message || '결제 위젯 오류')
                }
            } finally {
                if (!cancelled) {
                    setWidgetLoading(false)
                }
            }
        }

        initWidget()

        return () => {
            cancelled = true

            try {
                paymentMethodWidgetRef.current?.destroy?.()
                agreementWidgetRef.current?.destroy?.()
            } catch (e) {
                console.warn('결제 위젯 해제 중 경고:', e)
            }

            paymentMethodWidgetRef.current = null
            agreementWidgetRef.current = null
            widgetsRef.current = null
        }
    }, [
        pageLoading,
        clientKey,
        customerKey,
        paymentInfo.amount,
        paymentInfo.orderId,
        paymentMethodId,
        agreementId,
        widgetRetryKey,
    ])

    async function handlePayment() {
        try {
            if (!widgetsRef.current || !widgetReady) {
                alert('결제 준비 중입니다. 잠시 후 다시 시도해주세요.')
                return
            }

            await widgetsRef.current.requestPayment({
                orderId: paymentInfo.orderId,
                orderName: paymentInfo.eventName,
                successUrl: `${window.location.origin}/events/${eventId}/payment/success`,
                failUrl: `${window.location.origin}/events/${eventId}/payment/fail`,
            })
        } catch (error) {
            console.error(error)
            alert(error?.message || '결제 오류')
        }
    }

    function handleRetryWidget() {
        setWidgetReady(false)
        setInitError('')
        setWidgetRetryKey((prev) => prev + 1)
    }

    return {
        eventName: paymentInfo.eventName,
        amount: paymentInfo.amount,
        applicationId: paymentInfo.applicationId,
        orderId: paymentInfo.orderId,
        paymentMethodId,
        agreementId,
        widgetReady,
        loading: pageLoading || widgetLoading,
        initError,
        handlePayment,
        handleRetryWidget,
    }
}