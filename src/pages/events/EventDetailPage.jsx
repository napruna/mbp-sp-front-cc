import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
    EventDetailBottomBar,
    EventDetailCourseTab,
    EventDetailHero,
    EventDetailInfoTab,
    EventDetailParticipantsTab,
    EventDetailSummaryGrid,
    EventDetailTabs,
} from '../../components/events'
import { useEventDetailPage } from '../../hooks/events'
import EventReviewSection from '../../components/review/EventReviewSection'
import '../../styles/pages/events/EventDetailPage.css'

export default function EventDetailPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const location = useLocation()

    const {
        event,
        myApplication,
        loading,
        errorMessage,
        activeTab,
        setActiveTab,
        courseDownloadUrl,
        participantStats,
        participationRate,
        deadlinePassed,
        effectiveStatus,
        applyButtonText,
        isApplyDisabled,
        handleApplyClick,
    } = useEventDetailPage({
        eventId: id,
        navigate,
        location,
    })

    if (loading) {
        return (
            <div className="event-detail-page">
                <div className="event-detail-empty empty-state">
                    <p className="empty-state__title">대회 정보를 불러오는 중입니다.</p>
                    <p className="empty-state__description">잠시만 기다려주세요.</p>
                </div>
            </div>
        )
    }

    if (errorMessage || !event) {
        return (
            <div className="event-detail-page">
                <div className="event-detail-empty empty-state">
                    <p className="empty-state__title">대회 정보를 불러오지 못했습니다.</p>
                    <p className="empty-state__description">
                        {errorMessage || '대회 정보를 찾을 수 없습니다.'}
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="event-detail-page">
            <EventDetailHero
                event={event}
                deadlinePassed={deadlinePassed}
                effectiveStatus={effectiveStatus}
                onBack={() => navigate('/events')}
            />

            <div className="event-detail-body">
                <EventDetailSummaryGrid event={event} />

                {myApplication?.fee_option_name ? (
                    <div className="event-my-option-box">
                        내 신청 옵션: {myApplication.fee_option_name} ({Number(myApplication.amount || 0).toLocaleString()}원)
                    </div>
                ) : null}

                <EventDetailTabs
                    activeTab={activeTab}
                    onChangeTab={setActiveTab}
                />

                <div className="event-detail-tab-content">
                    {activeTab === 'info' ? (
                        <EventDetailInfoTab event={event} />
                    ) : null}

                    {activeTab === 'course' ? (
                        <EventDetailCourseTab
                            event={event}
                            courseDownloadUrl={courseDownloadUrl}
                        />
                    ) : null}

                    {activeTab === 'participants' ? (
                        <EventDetailParticipantsTab
                            event={event}
                            participationRate={participationRate}
                            participantStats={participantStats}
                        />
                    ) : null}

                    {activeTab === 'reviews' ? (
                        <EventReviewSection eventId={event.id} />
                    ) : null}
                </div>
            </div>

            <EventDetailBottomBar
                event={event}
                applyButtonText={applyButtonText}
                isApplyDisabled={isApplyDisabled}
                onApply={handleApplyClick}
            />
        </div>
    )
}