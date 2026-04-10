import { useNavigate, useParams } from 'react-router-dom'
import {
    PaymentResultActions,
    PaymentResultCard,
} from '../../components/events'
import { usePaymentSuccessPage } from '../../hooks/events'

export default function PaymentSuccessPage() {
    const navigate = useNavigate()
    const { id } = useParams()

    const {
        loading,
        message,
        errorMessage,
    } = usePaymentSuccessPage({
        navigate,
        eventId: id,
    })

    const icon = errorMessage ? '❌' : loading ? '⏳' : '✅'
    const title = errorMessage
        ? '결제 처리 실패'
        : loading
            ? '결제 확인 중'
            : '결제 완료'
    const subtitle = loading
        ? message
        : errorMessage
            ? errorMessage
            : message

    const actions = !loading
        ? errorMessage
            ? [
                {
                    label: '대회 목록으로 이동',
                    className: 'btn btn--secondary',
                    onClick: () => navigate('/events'),
                },
            ]
            : [
                {
                    label: '대회 보러가기',
                    className: 'btn btn--primary',
                    onClick: () => navigate('/events'),
                },
            ]
        : []

    return (
        <div className="page-container">
            <PaymentResultCard
                icon={icon}
                title={title}
                subtitle={subtitle}
            />

            <PaymentResultActions actions={actions} />
        </div>
    )
}