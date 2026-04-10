import { getEventImageUrl } from '../../utils/eventImage'

function formatDate(dateString) {
    if (!dateString) return '-'

    const date = new Date(dateString)
    if (Number.isNaN(date.getTime())) return '-'

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}.${month}.${day}`
}

function getStatusLabel(status) {
    switch (status) {
        case 'APPLIED':
            return '신청완료'
        case 'PENDING_PAYMENT':
            return '결제대기'
        case 'PAID':
            return '결제완료'
        default:
            return status || '-'
    }
}

function getStatusBadgeClass(status) {
    switch (status) {
        case 'APPLIED':
            return 'badge badge--primary'
        case 'PENDING_PAYMENT':
            return 'badge badge--warning'
        case 'PAID':
            return 'badge badge--success'
        default:
            return 'badge badge--neutral'
    }
}

export default function MyApplicationList({ applications = [], onClickEvent }) {
    return (
        <section className="mypage-card">
            <div className="section-header">
                <h2 className="section-header__title">신청 대회</h2>
            </div>

            {applications.length === 0 ? (
                <div className="mypage-empty empty-state">
                    <p className="empty-state__title">신청한 대회가 없습니다.</p>
                    <p className="empty-state__description">
                        대회찾기에서 원하는 대회를 신청해보세요.
                    </p>
                </div>
            ) : (
                <div className="mypage-application-list">
                    {applications.map((item) => {
                        const event = item.events

                        return (
                            <div
                                key={item.id}
                                className="mypage-application-card"
                                onClick={() => onClickEvent?.(event?.id)}
                            >
                                <div className="mypage-application-image-wrap">
                                    <img
                                        src={getEventImageUrl(event?.image_url)}
                                        alt={event?.event_name || '대회 이미지'}
                                        className="mypage-application-image"
                                        onError={(e) => {
                                            e.currentTarget.src = getEventImageUrl('')
                                        }}
                                    />
                                    <span className={`mypage-application-status ${getStatusBadgeClass(item.status)}`}>
                                        {getStatusLabel(item.status)}
                                    </span>
                                </div>

                                <div className="mypage-application-body">
                                    <div className="mypage-application-title">
                                        {event?.event_name || '대회명 없음'}
                                    </div>
                                    <div className="mypage-application-meta">
                                        {formatDate(event?.start_at)}
                                        {item?.fee_option_name ? `  ·  신청: ${item.fee_option_name}` : ''}
                                    </div>
                                    <div className="mypage-application-meta">
                                        {event?.venue || '장소 미정'}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </section>
    )
}