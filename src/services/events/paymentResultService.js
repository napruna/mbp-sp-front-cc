import { confirmEventPayment } from './applicationService'

export function getPaymentSuccessParams(search) {
    const query = new URLSearchParams(search)

    return {
        paymentKey: query.get('paymentKey'),
        orderId: query.get('orderId'),
        amount: query.get('amount'),
    }
}

export function getPaymentFailParams(search) {
    const query = new URLSearchParams(search)

    return {
        message: query.get('message') || '',
        code: query.get('code') || '',
    }
}

export function validatePaymentSuccessParams({ paymentKey, orderId, amount }) {
    if (!paymentKey || !orderId || !amount) {
        throw new Error('결제 승인에 필요한 파라미터가 없습니다.')
    }
}

export async function confirmPaymentFromSearch(search) {
    const params = getPaymentSuccessParams(search)

    validatePaymentSuccessParams(params)

    await confirmEventPayment({
        paymentKey: params.paymentKey,
        orderId: params.orderId,
        amount: params.amount,
    })

    return params
}