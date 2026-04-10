export default function EventPaymentErrorCard({ message }) {
    if (!message) return null

    return (
        <div className="card-list">
            <div className="card card--outlined">
                <div className="card__body">
                    <p className="form-error">{message}</p>
                </div>
            </div>
        </div>
    )
}