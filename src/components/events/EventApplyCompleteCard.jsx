import '../../styles/components/events/EventApplyCompleteCard.css'

export default function EventApplyCompleteCard({
    icon,
    title,
    subtitle,
    detail,
}) {
    return (
        <div className="card-list result-card">
            <div className="card">
                <div className="card__body result-card__body">
                    <div className="result-card__icon">{icon}</div>

                    <h1 className="page-title result-card__title">{title}</h1>

                    <p className="result-card__subtitle">{subtitle}</p>

                    {detail && (
                        <p className="result-card__detail">{detail}</p>
                    )}
                </div>
            </div>
        </div>
    )
}