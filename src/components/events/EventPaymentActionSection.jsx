export default function EventPaymentActionSection({
    amount,
    loading,
    widgetReady,
    onSubmit,
}) {
    return (
        <div className="section">
            <button
                className="btn btn--primary"
                onClick={onSubmit}
                disabled={!widgetReady || loading}
            >
                {loading ? '결제 준비 중...' : `결제하기 (${Number(amount || 0).toLocaleString()}원)`}
            </button>
        </div>
    )
}