import HomeEventCard from './HomeEventCard'
import '../../styles/components/home/UpcomingEventsSection.css'

export default function UpcomingEventsSection({
    events = [],
    loading = false,
    error = '',
    onClickEvent,
    onClickViewAll,
}) {
    const safeEvents = Array.isArray(events) ? events : []
    const hasEvents = safeEvents.length > 0

    function handleViewAllClick() {
        onClickViewAll?.()
    }

    return (
        <section className="upcoming-section" aria-labelledby="upcoming-section-title">
            <div className="upcoming-section__header section-header">
                <h2
                    id="upcoming-section-title"
                    className="upcoming-section__title section-header__title"
                >
                    곧 다가오는 대회
                </h2>

                <button
                    type="button"
                    className="upcoming-section__view-all"
                    onClick={handleViewAllClick}
                >
                    모두보기
                </button>
            </div>

            {loading && (
                <div className="empty-state" aria-live="polite">
                    <p className="empty-state__title">대회 목록을 불러오는 중입니다.</p>
                    <p className="empty-state__description">잠시만 기다려주세요.</p>
                </div>
            )}

            {!loading && error && (
                <div className="empty-state" aria-live="polite">
                    <p className="empty-state__title">대회 목록을 불러오지 못했습니다.</p>
                    <p className="empty-state__description">
                        잠시 후 다시 시도해주세요.
                    </p>
                </div>
            )}

            {!loading && !error && !hasEvents && (
                <div className="empty-state" aria-live="polite">
                    <p className="empty-state__title">예정된 대회가 없습니다.</p>
                    <p className="empty-state__description">
                        다른 일정이 등록되면 이곳에 표시됩니다.
                    </p>
                </div>
            )}

            {!loading && !error && hasEvents && (
                <div className="upcoming-section__list">
                    {safeEvents.map((event, index) => (
                        <HomeEventCard
                            key={event?.id ?? `event-${index}`}
                            event={event}
                            onClick={onClickEvent}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}