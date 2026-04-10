import EventCard from './EventCard'

export default function EventList({ events, onClickEvent }) {
    return (
        <div className="events-list">
            {events.map((event) => (
                <EventCard
                    key={event.id}
                    event={event}
                    onClick={() => onClickEvent(event)}
                />
            ))}
        </div>
    )
}