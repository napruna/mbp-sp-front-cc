import '../../styles/components/events/PaymentResultCard.css'

export default function PaymentResultCard({
    icon,
    title,
    subtitle,
    detailMessage,
    detailCode,
}) {
    return (
        <div className="card-list result-card">
            <div className="card">
                <div className="card__body result-card__body">
                    <div className="result-card__icon">{icon}</div>

                    <h1 className="page-title result-card__title">{title}</h1>

                    <p className="result-card__subtitle">{subtitle}</p>

                    {detailMessage && (
                        <p className="result-card__detail">{detailMessage}</p>
                    )}

                    {detailCode && (
                        <p className="result-card__detail result-card__detail--subtle">
                            오류 코드: {detailCode}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}