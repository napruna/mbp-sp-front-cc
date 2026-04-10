import { useState } from 'react'
import { getEventImageUrl } from '../../utils/eventImage'
import '../../styles/components/calendar/AppliedEventsCarousel.css'

function formatParticipants(current, total) {
    const currentCount = Number(current) || 0
    const totalCount = Number(total) || 0

    if (totalCount <= 0) {
        return '참가 인원 미정'
    }

    return `${currentCount.toLocaleString()} / ${totalCount.toLocaleString()}명`
}

function getDDay(startAt) {
    if (!startAt) return '-'

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const eventDate = new Date(startAt)

    if (Number.isNaN(eventDate.getTime())) {
        return '-'
    }

    eventDate.setHours(0, 0, 0, 0)

    const diff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24))

    if (diff === 0) return 'D-Day'
    if (diff > 0) return `D-${diff}`
    return `D+${Math.abs(diff)}`
}

export default function AppliedEventsCarousel({
    events = [],
    onClickEvent,
}) {
    const safeEvents = Array.isArray(events) ? events : []

    return (
        <section className="calendar-section">
            <h2 className="calendar-section__title">내가 신청한 대회</h2>

            {safeEvents.length === 0 ? (
                <div className="calendar-empty-box">신청한 대회가 없습니다.</div>
            ) : (
                <div className="applied-carousel">
                    {safeEvents.map((event) => (
                        <AppliedEventCard
                            key={event?.id ?? `event-${event?.start_at ?? Math.random()}`}
                            event={event}
                            onClickEvent={onClickEvent}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}

function AppliedEventCard({ event = {}, onClickEvent }) {
    const [imageError, setImageError] = useState(false)

    const eventId = event?.id
    const title = event?.event_name || '대회명 미정'
    const imageUrl = !imageError ? getEventImageUrl(event?.image_url) : ''

    function handleClick() {
        if (!eventId) return
        onClickEvent?.(eventId)
    }

    return (
        <button
            type="button"
            className="applied-card"
            onClick={handleClick}
            disabled={!eventId}
            aria-label={`${title} 상세 보기`}
        >
            <div className="applied-card__image-wrap">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={title}
                        className="applied-card__image"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="applied-card__image applied-card__image--placeholder">
                        이미지 준비중
                    </div>
                )}
            </div>

            <div className="applied-card__body">
                <div className="applied-card__title">{title}</div>

                <div className="applied-card__bottom">
                    <span className="applied-card__dday">{getDDay(event?.start_at)}</span>
                    <span className="applied-card__meta">
                        {formatParticipants(event?.capacity_current, event?.capacity_total)}
                    </span>
                </div>
            </div>
        </button>
    )
}