import { ArrowLeft } from 'lucide-react'
import '../../styles/components/events/EventApplyHeader.css'

export default function EventApplyHeader({
    title = '',
    onBack,
}) {
    return (
        <div className="event-apply-header">
            <button
                type="button"
                className="event-apply-header__back"
                onClick={onBack}
                aria-label="뒤로가기"
            >
                <ArrowLeft size={20} />
            </button>

            <h1 className="event-apply-header__title">{title}</h1>

            <div className="event-apply-header__spacer" />
        </div>
    )
}