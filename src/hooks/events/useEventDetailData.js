import { useEffect, useState } from 'react'
import { getPublicEventDetail } from '../../services/events/eventService'

export default function useEventDetailData({ eventId }) {
    const [event, setEvent] = useState(null)
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        let isMounted = true

        async function fetchEventDetail() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setErrorMessage('')
                }

                const data = await getPublicEventDetail(Number(eventId))

                if (!isMounted) return

                setEvent(data || null)
            } catch (error) {
                console.error('대회 상세 조회 실패:', error)

                if (!isMounted) return

                setErrorMessage('대회 정보를 불러오는 중 오류가 발생했습니다.')
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchEventDetail()

        return () => {
            isMounted = false
        }
    }, [eventId])

    return {
        event,
        loading,
        errorMessage,
    }
}