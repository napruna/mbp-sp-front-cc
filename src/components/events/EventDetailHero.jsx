import { ArrowLeft } from 'lucide-react'
import { getEventImageUrl } from '../../utils/eventImage'

function getStatusLabel(status) {
    if (status === 'OPEN') return '신청가능'
    if (status === 'CLOSED') return '마감'
    if (status === 'ENDED') return '종료'
    if (status === 'HIDDEN') return '숨김'
    if (status === 'DRAFT') return '임시저장'
    if (status === 'CANCELLED') return '취소'
    return status || '상태없음'
}

function getStatusBadgeClass(status) {
    if (status === 'OPEN') return 'badge--primary'
    if (status === 'CLOSED') return 'badge--neutral'
    if (status === 'ENDED') return 'badge--neutral'
    if (status === 'HIDDEN') return 'badge--neutral'
    if (status === 'DRAFT') return 'badge--warning'
    if (status === 'CANCELLED') return 'badge--neutral'
    return 'badge--neutral'
}

function getDday(deadline) {
    if (!deadline) return ''

    const today = new Date()
    const deadlineDate = new Date(deadline)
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

export default function EventDetailHero({
    event,
    deadlinePassed,
    effectiveStatus,
    onBack,
}) {
    return (
        <div className="event-detail-hero">
            <img
                src={getEventImageUrl(event.image_url)}
                alt={event.event_name}
                className="event-detail-hero__image"
                onError={(e) => {
                    e.currentTarget.src = getEventImageUrl('')
                }}
            />

            <div className="event-detail-hero__top">
                <button
                    type="button"
                    className="event-detail-back"
                    onClick={onBack}
                    aria-label="뒤로가기"
                >
                    <ArrowLeft size={22} />
                </button>

                <div className="event-detail-badges">
                    <span
                        className={`event-detail-dday badge ${deadlinePassed ? 'badge--neutral' : 'badge--warning'
                            }`}
                    >
                        {getDday(event.registration_deadline)}
                    </span>

                    <span className={`event-detail-status badge ${getStatusBadgeClass(effectiveStatus)}`}>
                        {getStatusLabel(effectiveStatus)}
                    </span>
                </div>
            </div>
        </div>
    )
}