import { useNavigate } from 'react-router-dom'
import {
    PaymentResultActions,
    PaymentResultCard,
} from '../../components/events'
import { usePaymentFailPage } from '../../hooks/events'

export default function PaymentFailPage() {
    const navigate = useNavigate()

    const {
        message,
        code,
    } = usePaymentFailPage()

    const actions = [
        {
            label: '대회 목록으로 이동',
            className: 'btn btn--primary',
            onClick: () => navigate('/events'),
        },
        {
            label: '다시 시도',
            className: 'btn btn--secondary',
            onClick: () => navigate(-1),
        },
    ]

    return (
        <div className="page-container">
            <PaymentResultCard
                icon="❌"
                title="결제 실패"
                subtitle="결제 처리 중 문제가 발생했습니다."
                detailMessage={message}
                detailCode={code}
            />

            <PaymentResultActions actions={actions} />
        </div>
    )
}