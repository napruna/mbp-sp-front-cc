import { useState } from 'react'
import { getEventImageUrl } from '../../utils/eventImage'
import '../../styles/components/home/HomeEventCard.css'

function formatDate(dateString) {
    if (!dateString) return '-'

    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
        return '-'
    }

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}.${month}.${day}`
}

function formatPrice(price) {
    const numericPrice = Number(price)

    if (!numericPrice || numericPrice <= 0) {
        return '무료'
    }

    return `${numericPrice.toLocaleString()}원`
}

function getPriceBadgeClass(price) {
    const numericPrice = Number(price)

    if (!numericPrice || numericPrice <= 0) {
        return 'badge badge--success'
    }

    return 'badge badge--primary'
}

function getRecruitStatus(capacityCurrent, capacityTotal) {
    const current = Number(capacityCurrent) || 0
    const total = Number(capacityTotal) || 0

    if (total <= 0) {
        return '모집 인원 미정'
    }

    return `${current}/${total}명`
}

export default function HomeEventCard({ event = {}, onClick }) {
    const [imageError, setImageError] = useState(false)

    const eventId = event?.id
    const title = event?.event_name || '대회명 미정'
    const venue = event?.venue || '장소 추후 공지'
    const imageUrl = !imageError ? getEventImageUrl(event?.image_url) : ''

    function handleClick() {
        if (!eventId) return
        onClick?.(eventId)
    }

    return (
        <button
            type="button"
            className="home-event-card"
            onClick={handleClick}
            disabled={!eventId}
            aria-label={`${title} 상세 보기`}
        >
            <div className="home-event-card__image-wrap">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={title}
                        className="home-event-card__image"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="home-event-card__image home-event-card__image--placeholder">
                        이미지 준비중
                    </div>
                )}
            </div>

            <div className="home-event-card__body">
                <h3 className="home-event-card__title">{title}</h3>

                <div className="home-event-card__meta">{formatDate(event?.start_at)}</div>
                <div className="home-event-card__meta">{venue}</div>

                <div className="home-event-card__bottom">
                    <span
                        className={`home-event-card__price ${getPriceBadgeClass(
                            event?.entry_fee
                        )}`}
                    >
                        {formatPrice(event?.entry_fee)}
                    </span>

                    <span className="home-event-card__capacity">
                        {getRecruitStatus(
                            event?.capacity_current,
                            event?.capacity_total
                        )}
                    </span>
                </div>
            </div>
        </button>
    )
}