import EventReviewTab from '../../components/review/EventReviewTab'

export default function EventDetailReviewsTab({ eventId }) {
    return (
        <div className="event-detail-section">
            <EventReviewTab eventId={eventId} />
        </div>
    )
}