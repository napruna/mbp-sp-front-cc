import { formatPaymentPrice } from '../../services/events/paymentService'

export default function EventPaymentSummaryCard({
    eventName,
    applicationId,
    orderId,
    amount,
}) {
    return (
        <div className="card-list">
            <div className="card">
                <div className="card__body">
                    <h2 className="card__title">{eventName}</h2>
                    <p className="card__subtitle">신청번호: {applicationId || '-'}</p>
                    <p className="card__subtitle">주문번호: {orderId || '-'}</p>
                    <p className="card__text">{formatPaymentPrice(amount)}</p>
                </div>
            </div>
        </div>
    )
}