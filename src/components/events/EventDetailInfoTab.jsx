import '../../styles/components/events/EventDetailInfoTab.css'

export default function EventDetailInfoTab({ event }) {
    return (
        <div className="event-detail-section-stack">
            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">대회 소개</h2>
                </div>
                <p>{event.description || '대회 소개 정보가 없습니다.'}</p>
            </section>

            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">외부 신청 URL</h2>
                </div>

                {event.external_apply_url ? (
                    <a
                        href={event.external_apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="event-external-link"
                        title={event.external_apply_url}
                    >
                        {event.external_apply_url}
                    </a>
                ) : (
                    <p>외부 신청 URL 정보가 없습니다.</p>
                )}
            </section>

            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">참가 자격</h2>
                </div>
                <p>{event.target_audience || '참가 자격 정보가 없습니다.'}</p>
            </section>

            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">제공 물품</h2>
                </div>
                <p>{event.items_provided || '제공 물품 정보가 없습니다.'}</p>
            </section>

            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">유의사항</h2>
                </div>
                <p>{event.precautions || '유의사항 정보가 없습니다.'}</p>
            </section>
        </div>
    )
}