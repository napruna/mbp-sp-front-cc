export function isDeadlinePassed(registrationDeadline) {
    if (!registrationDeadline) return false

    const deadline = new Date(registrationDeadline)
    if (Number.isNaN(deadline.getTime())) return false

    return deadline.getTime() < Date.now()
}

export function getEffectiveEventStatus(event) {
    if (!event) return 'HIDDEN'

    if (event.status === 'OPEN' && isDeadlinePassed(event.registration_deadline)) {
        return 'CLOSED'
    }

    return event.status
}

export function formatEventDate(dateText) {
    if (!dateText) return '-'

    const date = new Date(dateText)
    if (Number.isNaN(date.getTime())) return '-'

    const weekdays = ['일', '월', '화', '수', '목', '금', '토']

    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(
        date.getDate()
    ).padStart(2, '0')} (${weekdays[date.getDay()]})`
}

export function formatEventPrice(price) {
    if (!price || Number(price) === 0) return 'FREE'
    return `${Number(price).toLocaleString()}원`
}

export function getEventCategoryLabel(category) {
    if (category === 'RUNNING') return '러닝'
    if (category === 'TRAIL_RUNNING') return '트레일런'
    if (category === 'CYCLING') return '사이클'
    if (category === 'TRIATHLON') return '트라이애슬론'
    return '기타'
}

export function getEventStatusLabel(status) {
    if (status === 'OPEN') return '신청가능'
    if (status === 'CLOSED') return '마감'
    if (status === 'ENDED') return '종료'
    if (status === 'HIDDEN') return '숨김'
    if (status === 'DRAFT') return '임시저장'
    if (status === 'CANCELLED') return '취소'
    return status || '상태없음'
}

export function getEventStatusType(status) {
    if (status === 'OPEN') return 'open'
    if (status === 'CLOSED' || status === 'ENDED') return 'closed'
    return 'closing'
}

export function getAdminEventStatusLabel(status) {
    if (status === 'OPEN') return '공개'
    if (status === 'CLOSED') return '마감'
    if (status === 'ENDED') return '종료'
    if (status === 'HIDDEN') return '숨김'
    if (status === 'DRAFT') return '임시저장'
    if (status === 'CANCELLED') return '취소'
    return status || '-'
}

export function getAdminEventStatusClassName(status) {
    if (status === 'OPEN') return 'admin-event-item__status--open'
    if (status === 'CLOSED') return 'admin-event-item__status--closed'
    if (status === 'ENDED') return 'admin-event-item__status--ended'
    if (status === 'HIDDEN') return 'admin-event-item__status--hidden'
    if (status === 'DRAFT') return 'admin-event-item__status--draft'
    if (status === 'CANCELLED') return 'admin-event-item__status--cancelled'
    return ''
}

export function getAdminEventCategoryClassName(category) {
    if (category === 'RUNNING') return 'admin-event-item__category--running'
    if (category === 'TRAIL_RUNNING') return 'admin-event-item__category--trail'
    if (category === 'CYCLING') return 'admin-event-item__category--cycling'
    if (category === 'TRIATHLON') return 'admin-event-item__category--triathlon'
    return ''
}

export function getEventDday(registrationDeadline) {
    if (!registrationDeadline) return ''

    const today = new Date()
    const deadlineDate = new Date(registrationDeadline)
    if (Number.isNaN(deadlineDate.getTime())) return ''

    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const deadlineStart = new Date(
        deadlineDate.getFullYear(),
        deadlineDate.getMonth(),
        deadlineDate.getDate()
    )

    const diffMs = deadlineStart - todayStart
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return '마감'
    if (diffDays === 0) return 'D-DAY'
    return `D-${diffDays}`
}

export function buildEventLocation(event) {
    if (event?.venue) return event.venue

    const addressParts = [event?.address1, event?.address2].filter(Boolean)
    if (addressParts.length > 0) return addressParts.join(' ')

    return '장소 정보 없음'
}

export function getDeadlineStatus(deadline) {
    if (!deadline) return { text: '-', className: '' }

    const now = new Date()
    const d = new Date(deadline)
    const diff = (d - now) / (1000 * 60 * 60 * 24)

    if (diff < 0) return { text: '마감', className: 'deadline--closed' }
    if (diff <= 3) return { text: '임박', className: 'deadline--urgent' }
    return { text: '진행중', className: 'deadline--open' }
}