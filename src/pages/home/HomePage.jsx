import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HeroBanner from '../../components/home/HeroBanner'
import UpcomingEventsSection from '../../components/home/UpcomingEventsSection'
import { getUpcomingEvents } from '../../services/events/eventService'
import '../../styles/pages/home/HomePage.css'

export default function HomePage() {
    const navigate = useNavigate()

    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let isMounted = true

        async function fetchEvents() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setError(null)
                }

                const data = await getUpcomingEvents(5)

                if (!isMounted) return

                setEvents(Array.isArray(data) ? data : [])
            } catch (err) {
                console.error('홈 대회 조회 실패:', err)

                if (!isMounted) return

                setEvents([])
                setError(err?.message || '홈 대회 정보를 불러오지 못했습니다.')
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchEvents()

        return () => {
            isMounted = false
        }
    }, [])

    const handleClickEvent = (eventId) => {
        navigate(`/events/${eventId}`)
    }

    const handleClickViewAll = () => {
        navigate('/events')
    }

    return (
        <div className="home-page">
            <div className="home-page__container">
                <HeroBanner />

                <UpcomingEventsSection
                    events={events}
                    loading={loading}
                    error={error}
                    onClickEvent={handleClickEvent}
                    onClickViewAll={handleClickViewAll}
                />
            </div>
        </div>
    )
}