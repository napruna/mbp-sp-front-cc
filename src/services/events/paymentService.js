import {
    getEventDetail,
    getMyApplication,
    preparePaymentOrder,
} from './applicationService'

export function formatPaymentPrice(price) {
    if (!price || Number(price) === 0) return '무료'
    return `${Number(price).toLocaleString()}원`
}

export function getPaymentCustomerKey(applicationId) {
    return `event-application-${applicationId || 'guest'}`
}

export function getPaymentWidgetIds(orderId) {
    const safeOrderId = orderId || 'empty'

    return {
        paymentMethodId: `payment-method-${safeOrderId}`,
        agreementId: `agreement-${safeOrderId}`,
    }
}

export function validatePaymentWidgetParams({ clientKey, orderId }) {
    if (!clientKey) {
        throw new Error('토스 클라이언트 키가 설정되지 않았습니다.')
    }

    if (!orderId) {
        throw new Error('주문번호가 없습니다.')
    }
}

export async function getEventPaymentPageData(eventId, locationState) {
    const stateEventName = locationState?.eventName || ''
    const stateAmount = Number(locationState?.amount || 0)
    const stateApplicationId = locationState?.applicationId || null
    const stateOrderId = locationState?.orderId || ''

    if (stateEventName && stateApplicationId && stateOrderId) {
        return {
            eventId: Number(eventId),
            eventName: stateEventName,
            amount: stateAmount,
            applicationId: stateApplicationId,
            orderId: stateOrderId,
            paymentStatus: 'PENDING_PAYMENT',
        }
    }

    const [event, myApplication] = await Promise.all([
        getEventDetail(Number(eventId)),
        getMyApplication(Number(eventId)),
    ])

    if (!event) {
        throw new Error('대회 정보를 찾을 수 없습니다.')
    }

    if (!myApplication) {
        throw new Error('결제 가능한 신청 정보가 없습니다.')
    }

    const applicationId = stateApplicationId || myApplication.id
    const eventName = stateEventName || event.event_name || '대회'
    const amount = Number(
        stateAmount ?? myApplication.amount ?? event.entry_fee ?? 0
    )

    let orderId = stateOrderId || myApplication.order_id || ''

    if (!orderId && myApplication.status === 'PENDING_PAYMENT') {
        const paymentOrder = await preparePaymentOrder(applicationId)
        orderId = paymentOrder?.order_id || ''
    }

    return {
        eventId: Number(eventId),
        eventName,
        amount,
        applicationId,
        orderId,
        paymentStatus: myApplication.status || '',
    }
}