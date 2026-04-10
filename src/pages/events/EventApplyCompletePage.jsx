import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
    EventApplyCompleteActions,
    EventApplyCompleteCard,
} from '../../components/events'
import { useEventApplyCompletePage } from '../../hooks/events'
import '../../styles/pages/events/EventApplyCompletePage.css'

export default function EventApplyCompletePage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { id } = useParams()

    const {
        icon,
        title,
        subtitle,
        detail,
    } = useEventApplyCompletePage({
        locationState: location.state,
    })

    const actions = [
        {
            label: '대회 상세로 이동',
            className: 'btn btn--primary',
            onClick: () => navigate(`/events/${id}`),
        },
        {
            label: '대회 목록으로 이동',
            className: 'btn btn--secondary',
            onClick: () => navigate('/events'),
        },
    ]

    return (
        <div className="app-page app-page--padded event-apply-complete-page">
            <div className="event-apply-complete-page__body">
                <EventApplyCompleteCard
                    icon={icon}
                    title={title}
                    subtitle={subtitle}
                    detail={detail}
                />

                <EventApplyCompleteActions actions={actions} />
            </div>
        </div>
    )
}