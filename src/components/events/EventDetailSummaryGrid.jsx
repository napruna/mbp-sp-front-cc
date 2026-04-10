import {
    CalendarDays,
    DollarSign,
    MapPin,
    Users,
} from 'lucide-react'

function formatDate(dateText) {
    if (!dateText) return '-'
    const date = new Date(dateText)
    if (Number.isNaN(date.getTime())) return '-'

    const weekdays = ['일', '월', '화', '수', '목', '금', '토']

    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(
        date.getDate()
    ).padStart(2, '0')} (${weekdays[date.getDay()]})`
}

function formatPrice(price) {
    if (!price || Number(price) === 0) return 'FREE'
    return `${Number(price).toLocaleString()}원`
}

function buildLocation(event) {
    if (!event) return '장소 정보 없음'
    if (event.venue) return event.venue

    const addressParts = [event.address1, event.address2].filter(Boolean)
    if (addressParts.length > 0) return addressParts.join(' ')

    return '장소 정보 없음'
}

function getCategoryLabel(category) {
    if (category === 'RUNNING') return '러닝'
    if (category === 'TRAIL_RUNNING') return '트레일런'
    if (category === 'CYCLING') return '사이클'
    if (category === 'TRIATHLON') return '트라이애슬론'
    return '기타'
}

export default function EventDetailSummaryGrid({ event }) {
    return (
        <>
            <h1 className="event-detail-title">{event.event_name}</h1>

            <div className="event-detail-category-row">
                <span className="event-detail-category">{getCategoryLabel(event.category)}</span>
            </div>

            <div className="event-detail-summary-grid">
                <div className="event-summary-card">
                    <CalendarDays size={18} />
                    <div>
                        <strong>일시</strong>
                        <span>{formatDate(event.start_at)}</span>
                    </div>
                </div>

                <div className="event-summary-card">
                    <CalendarDays size={18} />
                    <div>
                        <strong>접수마감</strong>
                        <span>{formatDate(event.registration_deadline)}</span>
                    </div>
                </div>

                <div className="event-summary-card">
                    <MapPin size={18} />
                    <div>
                        <strong>장소</strong>
                        <span>{buildLocation(event)}</span>
                    </div>
                </div>

                <div className="event-summary-card">
                    <Users size={18} />
                    <div>
                        <strong>신청</strong>
                        <span>
                            {Number(event.capacity_current || 0).toLocaleString()} /{' '}
                            {Number(event.capacity_total || 0).toLocaleString()}명
                        </span>
                    </div>
                </div>

                <div className="event-summary-card">
                    <DollarSign size={18} />
                    <div>
                        <strong>참가비</strong>

                        {Array.isArray(event?.event_fee_options) && event.event_fee_options.length > 0 ? (
                            <div className="event-fee-option-list">
                                {event.event_fee_options.map(option => (
                                    <div key={option.id}>
                                        {option.option_name} : {Number(option.price).toLocaleString()}원
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <span>{formatPrice(event.entry_fee)}</span>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}