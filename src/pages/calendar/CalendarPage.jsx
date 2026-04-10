import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppliedEventsCarousel from '../../components/calendar/AppliedEventsCarousel'
import MonthlyCalendar from '../../components/calendar/MonthlyCalendar'
import { getMyAppliedEventsForCalendar } from '../../services/calendar/calendarService'
import '../../styles/pages/calendar/CalendarPage.css'

export default function CalendarPage() {
    const navigate = useNavigate()

    const [loading, setLoading] = useState(true)
    const [events, setEvents] = useState([])
    const [errorMessage, setErrorMessage] = useState('')
    const [currentMonth, setCurrentMonth] = useState(new Date())

    useEffect(() => {
        let isMounted = true

        async function fetchCalendarData() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setErrorMessage('')
                }

                const result = await getMyAppliedEventsForCalendar()

                if (!isMounted) return

                if (result?.requiresLogin) {
                    navigate('/login')
                    return
                }

                setEvents(Array.isArray(result?.events) ? result.events : [])
            } catch (error) {
                console.error('캘린더 데이터 조회 실패:', error)

                if (!isMounted) return

                setEvents([])
                setErrorMessage('캘린더 정보를 불러오지 못했습니다.')
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchCalendarData()

        return () => {
            isMounted = false
        }
    }, [navigate])

    const handlePrevMonth = () => {
        setCurrentMonth(
            new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
        )
    }

    const handleNextMonth = () => {
        setCurrentMonth(
            new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
        )
    }

    const handleClickEvent = (eventId) => {
        navigate(`/events/${eventId}`)
    }

    return (
        <div className="calendar-page">
            <div className="calendar-page__container">
                <div className="page-header">
                    <h1 className="page-title">캘린더</h1>
                    <p className="page-subtitle">신청한 대회를 월별로 확인하세요</p>
                </div>

                {loading ? (
                    <div className="empty-state">불러오는 중...</div>
                ) : errorMessage ? (
                    <div className="empty-state">{errorMessage}</div>
                ) : (
                    <>
                        <AppliedEventsCarousel
                            events={events}
                            onClickEvent={handleClickEvent}
                        />

                        <MonthlyCalendar
                            currentMonth={currentMonth}
                            events={events}
                            onPrevMonth={handlePrevMonth}
                            onNextMonth={handleNextMonth}
                        />
                    </>
                )}
            </div>
        </div>
    )
}