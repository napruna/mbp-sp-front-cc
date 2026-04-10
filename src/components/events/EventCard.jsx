import { CalendarDays, MapPin } from 'lucide-react'
import { getEventImageUrl } from '../../utils/eventImage'
import {
    buildEventLocation,
    formatEventDate,
    formatEventPrice,
    getEffectiveEventStatus,
    getEventCategoryLabel,
    getEventDday,
    getEventStatusLabel,
    getEventStatusType,
} from '../../services/events'

export default function EventCard({ event, onClick }) {
    const effectiveStatus = getEffectiveEventStatus(event)

    return (
        <button
            type="button"
            className="event-card"
            onClick={onClick}
        >
            <div className="event-card__image-wrap">
                <img
                    src={getEventImageUrl(event.image_url)}
                    alt={event.event_name}
                    className="event-card__image"
                />

                <span className="event-dday">
                    {getEventDday(event.registration_deadline)}
                </span>

                <span
                    className={`event-status badge ${effectiveStatus === 'OPEN'
                        ? 'badge--primary'
                        : effectiveStatus === 'CLOSING'
                            ? 'badge--warning'
                            : 'badge--neutral'
                        }`}
                >
                    {getEventStatusLabel(effectiveStatus)}
                </span>
            </div>

            <div className="event-card__body">
                <div className="event-category-badge">
                    {getEventCategoryLabel(event.category)}
                </div>

                <h3 className="event-title">{event.event_name}</h3>

                <div className="event-meta">
                    <div className="event-meta-row">
                        <CalendarDays size={14} />
                        <span>대회일 {formatEventDate(event.start_at)}</span>
                    </div>

                    <div className="event-meta-row">
                        <CalendarDays size={14} />
                        <span>접수마감 {formatEventDate(event.registration_deadline)}</span>
                    </div>

                    <div className="event-meta-row">
                        <MapPin size={14} />
                        <span>{buildEventLocation(event)}</span>
                    </div>
                </div>

                <div className="event-footer">
                    <strong
                        className={`event-price badge ${Array.isArray(event?.event_fee_options) && event.event_fee_options.length > 0
                                ? 'badge--primary'
                                : Number(event.entry_fee) === 0
                                    ? 'badge--success'
                                    : 'badge--primary'
                            }`}
                    >
                        {(() => {
                            const hasOptions =
                                Array.isArray(event?.event_fee_options) &&
                                event.event_fee_options.length > 0

                            if (hasOptions) {
                                const prices = event.event_fee_options.map(o => Number(o.price || 0))
                                const min = Math.min(...prices)

                                if (!Number.isFinite(min) || min <= 0) return '무료~'
                                return `${min.toLocaleString()}원~`
                            }

                            return formatEventPrice(event.entry_fee)
                        })()}
                    </strong>

                    <span className="event-capacity">
                        {Number(event.capacity_current || 0).toLocaleString()}/
                        {Number(event.capacity_total || 0).toLocaleString()}명
                    </span>
                </div>
            </div>
        </button>
    )
}