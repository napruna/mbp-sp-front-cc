import { useEffect, useMemo, useState } from 'react'
import { getCourseFileDownloadUrl } from '../../services/events/applicationService'
import {
    getCurrentUserOrNull,
    getMyEventApplicationOrNull,
    getPublicEventDetail,
} from '../../services/events/eventService'
import {
    getEffectiveEventStatus,
    isDeadlinePassed,
} from '../../services/events'

function getParticipationRate(capacityCurrent, capacityTotal) {
    const total = Number(capacityTotal || 0)
    const current = Number(capacityCurrent || 0)

    if (total <= 0) return 0
    return Math.min(100, Math.round((current / total) * 100))
}

function getParticipantMockStats(capacityCurrent) {
    const total = Number(capacityCurrent || 0)

    return {
        total,
        maleRate: 65,
        femaleRate: 35,
        ageGroups: [
            { label: '20대', percent: 30, colorClass: 'age-20' },
            { label: '30대', percent: 40, colorClass: 'age-30' },
            { label: '40대', percent: 25, colorClass: 'age-40' },
            { label: '50대+', percent: 5, colorClass: 'age-50' },
        ],
    }
}

export default function useEventDetailPage({ eventId, navigate, location }) {
    const [event, setEvent] = useState(null)
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [activeTab, setActiveTab] = useState('info')
    const [myApplication, setMyApplication] = useState(null)

    useEffect(() => {
        fetchPageData()
    }, [eventId])

    async function fetchPageData() {
        try {
            setLoading(true)
            setErrorMessage('')

            const eventData = await getPublicEventDetail(Number(eventId))
            setEvent(eventData)

            try {
                const myApplicationData = await getMyEventApplicationOrNull(Number(eventId))
                setMyApplication(myApplicationData)
            } catch (applicationError) {
                console.error('내 신청 정보 조회 실패:', applicationError)
                setMyApplication(null)
            }
        } catch (error) {
            console.error(error)
            setErrorMessage(error.message || '대회 정보를 불러오는 중 오류가 발생했습니다.')
            setEvent(null)
            setMyApplication(null)
        } finally {
            setLoading(false)
        }
    }

    const courseDownloadUrl = useMemo(() => {
        return getCourseFileDownloadUrl(event?.course_info_url)
    }, [event?.course_info_url])

    const participantStats = useMemo(() => {
        return getParticipantMockStats(event?.capacity_current)
    }, [event?.capacity_current])

    const participationRate = useMemo(() => {
        return getParticipationRate(event?.capacity_current, event?.capacity_total)
    }, [event?.capacity_current, event?.capacity_total])

    const deadlinePassed = useMemo(() => {
        return isDeadlinePassed(event?.registration_deadline)
    }, [event?.registration_deadline])

    const isCapacityFull = useMemo(() => {
        if (!event) return false
        const total = Number(event.capacity_total || 0)
        const current = Number(event.capacity_current || 0)

        if (total <= 0) return false
        return current >= total
    }, [event])

    const isAppliedComplete = useMemo(() => {
        if (!myApplication) return false
        return ['APPLIED', 'PAID'].includes(myApplication.status)
    }, [myApplication])

    const isPendingPayment = useMemo(() => {
        return myApplication?.status === 'PENDING_PAYMENT'
    }, [myApplication])

    const effectiveStatus = useMemo(() => {
        return getEffectiveEventStatus(event)
    }, [event])

    const applyButtonText = useMemo(() => {
        if (isAppliedComplete) return '신청완료'
        if (isPendingPayment) return '결제 이어하기'
        if (deadlinePassed) return '접수마감'
        if (isCapacityFull) return '정원마감'
        if (effectiveStatus !== 'OPEN') return '신청불가'

        const hasOptions = Array.isArray(event?.event_fee_options) && event.event_fee_options.length > 0

        if (hasOptions) return '옵션 선택 후 신청하기'
        if (event?.entry_fee > 0) return '결제 후 신청하기'
        return '신청하기'
    }, [isAppliedComplete, isPendingPayment, event, deadlinePassed, isCapacityFull, effectiveStatus])

    const isApplyDisabled = useMemo(() => {
        if (!event) return true

        // 이미 신청은 했지만 결제 전 상태라면,
        // 접수마감/정원마감 이후에도 결제 이어하기는 가능해야 함
        if (isPendingPayment) return false

        if (isAppliedComplete) return true
        if (effectiveStatus !== 'OPEN') return true
        if (deadlinePassed) return true
        if (isCapacityFull) return true
        return false
    }, [
        event,
        isPendingPayment,
        isAppliedComplete,
        deadlinePassed,
        isCapacityFull,
        effectiveStatus,
    ])

    const handleApplyClick = async () => {
        try {
            const user = await getCurrentUserOrNull()

            if (!user) {
                navigate('/login', {
                    state: { redirectTo: location.pathname },
                })
                return
            }

            if (!event) {
                alert('대회 정보가 없습니다.')
                return
            }

            if (isPendingPayment) {
                navigate(`/events/${event.id}/payment`, {
                    state: {
                        eventName: event.event_name,
                        amount: event.entry_fee,
                        applicationId: myApplication?.id,
                        orderId: myApplication?.order_id,
                    },
                })
                return
            }

            if (isAppliedComplete) {
                alert('이미 신청한 대회입니다.')
                return
            }

            navigate(`/events/${event.id}/apply`, {
                state: {
                    from: location.pathname,
                },
            })
        } catch (err) {
            console.error('신청 처리 오류:', err)
            alert(err.message || '신청 처리 중 오류가 발생했습니다.')
        }
    }

    return {
        event,
        loading,
        errorMessage,
        activeTab,
        setActiveTab,
        myApplication,
        courseDownloadUrl,
        participantStats,
        participationRate,
        deadlinePassed,
        isCapacityFull,
        isAppliedComplete,
        isPendingPayment,
        effectiveStatus,
        applyButtonText,
        isApplyDisabled,
        handleApplyClick,
    }
}