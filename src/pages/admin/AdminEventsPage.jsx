import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getAdminEvents } from '../../services/events/eventService'
import {
    formatEventDate,
    getAdminEventCategoryClassName,
    getAdminEventStatusClassName,
    getAdminEventStatusLabel,
    getDeadlineStatus,
    getEventCategoryLabel,
} from '../../services/events'
import { getEventImageUrl } from '../../utils/eventImage'
import '../../styles/pages/admin/AdminEventsPage.css'

const PAGE_SIZE = 5

export default function AdminEventsPage() {
    const navigate = useNavigate()

    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [searchText, setSearchText] = useState('')
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

    useEffect(() => {
        let mounted = true

        async function fetchEvents() {
            try {
                setLoading(true)
                setErrorMessage('')

                const data = await getAdminEvents()

                if (!mounted) return

                setEvents(Array.isArray(data) ? data : [])
            } catch (error) {
                console.error(error)

                if (!mounted) return

                setErrorMessage('대회 목록을 불러오는 중 오류가 발생했습니다.')
                setEvents([])
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        fetchEvents()

        return () => {
            mounted = false
        }
    }, [])

    const filteredEvents = useMemo(() => {
        let result = [...events]

        if (searchText.trim()) {
            const keyword = searchText.trim().toLowerCase()

            result = result.filter((event) => {
                const eventName = event?.event_name?.toLowerCase() || ''
                const venue = event?.venue?.toLowerCase() || ''
                const address1 = event?.address1?.toLowerCase() || ''
                const address2 = event?.address2?.toLowerCase() || ''
                const category = getEventCategoryLabel(event?.category).toLowerCase()

                return (
                    eventName.includes(keyword) ||
                    venue.includes(keyword) ||
                    address1.includes(keyword) ||
                    address2.includes(keyword) ||
                    category.includes(keyword)
                )
            })
        }

        return result
    }, [events, searchText])

    const visibleEvents = useMemo(() => {
        return filteredEvents.slice(0, visibleCount)
    }, [filteredEvents, visibleCount])

    useEffect(() => {
        setVisibleCount(PAGE_SIZE)
    }, [searchText])

    function handleCreateClick() {
        navigate('/admin/events/new')
    }

    function handleEditClick(eventId) {
        if (!eventId) return
        navigate(`/admin/events/${eventId}/edit`)
    }

    return (
        <div className="admin-events-page">
            <div className="admin-events-page__header">
                <div className="admin-events-page__title-wrap">
                    <h1 className="admin-events-page__title">대회 관리</h1>
                    <p className="admin-events-page__description">
                        대회를 조회하고 등록 또는 수정할 수 있습니다.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-events-page__create-button"
                    onClick={handleCreateClick}
                >
                    대회 생성
                </button>
            </div>

            <div className="admin-events-page__search-box">
                <Search size={18} className="admin-events-page__search-icon" />
                <input
                    type="text"
                    className="admin-events-page__search-input"
                    placeholder="대회명, 카테고리, 장소, 주소 검색"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                />
            </div>

            <div className="admin-events-page__summary">
                총 {filteredEvents.length}개
            </div>

            {loading && (
                <div className="admin-events-page__empty" aria-live="polite">
                    불러오는 중입니다...
                </div>
            )}

            {!loading && errorMessage && (
                <div
                    className="admin-events-page__empty admin-events-page__empty--error"
                    aria-live="polite"
                >
                    {errorMessage}
                </div>
            )}

            {!loading && !errorMessage && filteredEvents.length === 0 && (
                <div className="admin-events-page__empty">
                    조회된 대회가 없습니다.
                </div>
            )}

            {!loading && !errorMessage && filteredEvents.length > 0 && (
                <>
                    <div className="admin-events-page__list">
                        {visibleEvents.map((event) => (
                            <EventCard
                                key={event?.id ?? `event-${Math.random()}`}
                                event={event}
                                onClick={handleEditClick}
                            />
                        ))}
                    </div>

                    {visibleCount < filteredEvents.length && (
                        <button
                            type="button"
                            className="admin-events-page__more-button"
                            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        >
                            더 보기
                        </button>
                    )}
                </>
            )}
        </div>
    )
}

function EventCard({ event, onClick }) {
    const [imageSrc, setImageSrc] = useState(getEventImageUrl(event?.image_url))

    useEffect(() => {
        setImageSrc(getEventImageUrl(event?.image_url))
    }, [event?.image_url])

    const eventId = event?.id
    const title = event?.event_name || '대회명 없음'
    const deadlineStatus = getDeadlineStatus(event?.registration_deadline)

    return (
        <button
            type="button"
            className="admin-event-item"
            onClick={() => onClick?.(eventId)}
            disabled={!eventId}
            aria-label={`${title} 수정 페이지로 이동`}
        >
            <div className="admin-event-item__image-wrap">
                <img
                    src={imageSrc}
                    alt={title}
                    className="admin-event-item__image"
                    onError={() => setImageSrc(getEventImageUrl(null))}
                />
            </div>

            <div className="admin-event-item__content">
                <div className="admin-event-item__top">
                    <span
                        className={`admin-event-item__category ${getAdminEventCategoryClassName(
                            event?.category
                        )}`}
                    >
                        {getEventCategoryLabel(event?.category)}
                    </span>

                    <span
                        className={`admin-event-item__status ${getAdminEventStatusClassName(
                            event?.status
                        )}`}
                    >
                        {getAdminEventStatusLabel(event?.status)}
                    </span>
                </div>

                <h3 className="admin-event-item__title">{title}</h3>

                <div className="admin-event-item__meta">
                    <div>대회일: {formatEventDate(event?.start_at)}</div>
                    <div>
                        접수마감: {formatEventDate(event?.registration_deadline)}
                        <span className={`deadline-badge ${deadlineStatus.className}`}>
                            {deadlineStatus.text}
                        </span>
                    </div>
                    <div>장소: {event?.venue || event?.address1 || '-'}</div>
                    <div>
                        신청: {Number(event?.capacity_current || 0).toLocaleString()} /{' '}
                        {Number(event?.capacity_total || 0).toLocaleString()}명
                    </div>
                </div>
            </div>
        </button>
    )
}