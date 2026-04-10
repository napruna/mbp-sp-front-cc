import { useEffect, useRef, useState } from 'react'
import { getPublicEvents } from '../../services/events/eventService'

export default function useEventsPageData({ selectedCategory, sortBy }) {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const restoredScrollRef = useRef(false)

    useEffect(() => {
        let isMounted = true

        async function fetchEvents() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setErrorMessage('')
                }

                const data = await getPublicEvents({
                    category: selectedCategory,
                    sortBy,
                })

                if (!isMounted) return

                setEvents(data || [])
            } catch (error) {
                console.error('대회 목록 조회 실패:', error)

                if (!isMounted) return

                setErrorMessage('대회 목록 조회 중 오류가 발생했습니다.')
                setEvents([])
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
    }, [selectedCategory, sortBy])

    function restoreScrollAfterRender(itemCount) {
        if (loading) return
        if (restoredScrollRef.current) return

        const savedScroll = sessionStorage.getItem('events_scroll')
        if (!savedScroll) return

        const targetScrollY = Number(savedScroll)

        const restoreWhenReady = () => {
            window.scrollTo(0, targetScrollY)

            window.requestAnimationFrame(() => {
                window.scrollTo(0, targetScrollY)
                restoredScrollRef.current = true
                sessionStorage.removeItem('events_scroll')
            })
        }

        const timer = window.setTimeout(restoreWhenReady, 120)
        return () => {
            window.clearTimeout(timer)
        }
    }

    return {
        events,
        loading,
        errorMessage,
        restoreScrollAfterRender,
    }
}