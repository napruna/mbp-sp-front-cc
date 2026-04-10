import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
    EventPaymentActionSection,
    EventPaymentErrorCard,
    EventPaymentSummaryCard,
    EventPaymentWidgetSection,
} from '../../components/events'
import { useEventPaymentPage } from '../../hooks/events'
import { EventApplyHeader } from '../../components/events'
import '../../styles/pages/events/EventPaymentPage.css'

export default function EventPaymentPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { id } = useParams()

    /* 함수 요약, 유의 사항
       - 결제 화면에서 뒤로가면 신청 화면으로 이동합니다.
       - 옵션 변경은 신청 화면에서 하도록 유도하는 용도입니다.
    */
    function handleBack() {
        navigate(`/events/${id}/apply`, {
            state: {
                from: `/events/${id}`,
            },
        })
    }

    const {
        eventName,
        amount,
        applicationId,
        orderId,
        paymentMethodId,
        agreementId,
        widgetReady,
        loading,
        initError,
        handlePayment,
        handleRetryWidget,
    } = useEventPaymentPage({
        eventId: id,
        locationState: location.state,
        navigate,
    })

    return (
        <div className="app-page app-page--padded event-payment-page">
            <EventApplyHeader
                title="결제하기"
                onBack={handleBack}
            />

            <div className="app-page__header event-payment-page__header">
                <h1 className="app-page__title event-payment-page__title">결제하기</h1>
                <p className="app-page__subtitle event-payment-page__subtitle">
                    참가비를 확인하고 결제를 진행해주세요
                </p>
            </div>

            <EventPaymentSummaryCard
                eventName={eventName}
                applicationId={applicationId}
                orderId={orderId}
                amount={amount}
            />

            <EventPaymentErrorCard message={initError} />

            {!initError && (
                <div className="event-payment-page__sections">
                    <EventPaymentWidgetSection
                        title="결제 수단"
                        elementId={paymentMethodId}
                    />

                    <EventPaymentWidgetSection
                        title="약관 동의"
                        elementId={agreementId}
                    />

                    <EventPaymentActionSection
                        amount={amount}
                        loading={loading}
                        widgetReady={widgetReady}
                        onSubmit={handlePayment}
                    />
                </div>
            )}

            {initError && (
                <div className="app-page__section event-payment-page__error-actions">
                    <button
                        className="btn btn--primary"
                        onClick={handleRetryWidget}
                    >
                        다시 불러오기
                    </button>

                    <button
                        className="btn btn--secondary"
                        onClick={() => navigate(`/events/${id}`)}
                    >
                        상세 페이지로 돌아가기
                    </button>
                </div>
            )}
        </div>
    )
}