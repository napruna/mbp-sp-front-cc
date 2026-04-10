function formatPrice(price) {
    if (!price || Number(price) === 0) return '무료'
    return `${Number(price).toLocaleString()}원`
}

export default function EventDetailBottomBar({
    event,
    applyButtonText,
    isApplyDisabled,
    onApply,
}) {
    return (
        <div className="event-detail-bottom-bar">
            <div className="event-detail-bottom-bar__price">
                {(() => {
                    const hasOptions =
                        Array.isArray(event?.event_fee_options) &&
                        event.event_fee_options.length > 0

                    if (hasOptions) {
                        const prices = event.event_fee_options.map((o) =>
                            Number(o.price || 0)
                        )
                        const min = Math.min(...prices)

                        if (!Number.isFinite(min) || min <= 0) return '무료~'
                        return `${min.toLocaleString()}원~`
                    }

                    return formatPrice(event.entry_fee)
                })()}
            </div>

            <button
                type="button"
                onClick={onApply}
                disabled={isApplyDisabled}
                className={`event-detail-apply-button ${isApplyDisabled ? 'disabled' : ''}`}
            >
                {applyButtonText}
            </button>
        </div>
    )
}