export function getEventApplyCompleteState(locationState) {
    const eventName = locationState?.eventName || '대회'
    const isPaid = Boolean(locationState?.isPaid)
    const amount = Number(locationState?.amount || 0)

    return {
        eventName,
        isPaid,
        amount,
    }
}

export function getEventApplyCompleteContent({ eventName, isPaid, amount }) {
    if (isPaid) {
        return {
            icon: '✅',
            title: '신청이 완료되었습니다',
            subtitle: `${eventName} 참가 신청과 결제가 정상적으로 완료되었습니다.`,
            detail: amount > 0
                ? `결제 금액: ${Number(amount).toLocaleString()}원`
                : '',
        }
    }

    return {
        icon: '✅',
        title: '신청이 완료되었습니다',
        subtitle: `${eventName} 참가 신청이 정상적으로 접수되었습니다.`,
        detail: '',
    }
}