export default function EventPaymentWidgetSection({ title, elementId }) {
    return (
        <section className="section">
            <h2 className="section-title">{title}</h2>
            <div id={elementId} />
        </section>
    )
}