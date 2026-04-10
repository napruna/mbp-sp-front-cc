import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { EventApplyHeader, EventApplyPhoneSection } from '../../components/events'
import { useEventApplyData, useEventApplySubmit } from '../../hooks/events'
import '../../styles/pages/events/EventApplyPage.css'

function formatDate(dateText) {
    if (!dateText) return '-'
    const date = new Date(dateText)
    if (Number.isNaN(date.getTime())) return '-'

    const weekdays = ['일', '월', '화', '수', '목', '금', '토']

    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(
        date.getDate()
    ).padStart(2, '0')} (${weekdays[date.getDay()]})`
}

function formatPrice(price) {
    if (!price || Number(price) === 0) return '무료'
    return `${Number(price).toLocaleString()}원`
}

function buildLocation(event) {
    if (!event) return '-'
    if (event.venue) return event.venue

    const addressParts = [event.address1, event.address2].filter(Boolean)
    return addressParts.length > 0 ? addressParts.join(' ') : '장소 정보 없음'
}

export default function EventApplyPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { id } = useParams()

    const handleBack = () => {
        const from = location.state?.from

        if (from) {
            navigate(from)
            return
        }

        navigate(`/events/${id}`)
    }

    const [submitting, setSubmitting] = useState(false)
    const [selectedFeeOptionId, setSelectedFeeOptionId] = useState('')

    const {
        loading,
        errorMessage,
        setErrorMessage,
        event,
        myApplication,
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        verificationMessage,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
    } = useEventApplyData({
        eventId: id,
        navigate,
        location,
    })

    const { handleNextAction } = useEventApplySubmit({
        eventId: id,
        navigate,
        event,
        myApplication,
        selectedFeeOptionId,
        phoneInput,
        isPhoneVerified,
        setErrorMessage,
        setSubmitting,
    })

    /* 함수 요약, 유의 사항
       - 옵션이 있으면 첫 옵션을 기본 선택합니다.
       - 이미 사용자가 선택한 값이 있으면 덮어쓰지 않습니다.
    */
    useEffect(() => {
        if (!Array.isArray(event?.event_fee_options) || event.event_fee_options.length === 0) {
            return
        }

        if (selectedFeeOptionId) {
            return
        }

        if (myApplication?.status === 'PENDING_PAYMENT' && myApplication?.fee_option_id) {
            setSelectedFeeOptionId(String(myApplication.fee_option_id))
            return
        }

        setSelectedFeeOptionId(String(event.event_fee_options[0].id))
    }, [
        event?.event_fee_options,
        myApplication?.status,
        myApplication?.fee_option_id,
        selectedFeeOptionId,
    ])

    if (loading) {
        return <div className="app-page__empty">불러오는 중...</div>
    }

    if (!event) {
        return (
            <div className="app-page app-page--bottom-space event-apply-page">
                <EventApplyHeader
                    title="대회 신청"
                    onBack={() => navigate(`/events/${id}`)}
                />

                <div className="app-page__empty">
                    {errorMessage || '대회 정보를 불러오지 못했습니다.'}
                </div>
            </div>
        )
    }

    return (
        <div className="app-page app-page--bottom-space event-apply-page">
            <EventApplyHeader
                title="대회 신청"
                onBack={handleBack}
            />

            <div className="app-page__body event-apply-page__body">
                <section className="info-card event-apply-page__summary-card">
                    <h2 className="info-card__title">{event.event_name}</h2>
                    <p className="info-card__meta">{formatDate(event.start_at)}</p>
                    <p className="info-card__meta">{buildLocation(event)}</p>
                    <strong className="info-card__price">
                        {(() => {
                            const hasOptions =
                                Array.isArray(event?.event_fee_options) &&
                                event.event_fee_options.length > 0

                            if (hasOptions) {
                                const prices = event.event_fee_options.map((o) =>
                                    Number(o.price || 0)
                                )
                                const min = Math.min(...prices)

                                if (!Number.isFinite(min) || min <= 0) return '무료~'
                                return `${min.toLocaleString()}원~`
                            }

                            return formatPrice(event.entry_fee)
                        })()}
                    </strong>
                </section>

                <EventApplyPhoneSection
                    phoneInput={phoneInput}
                    verificationCode={verificationCode}
                    sendingCode={sendingCode}
                    verifyingCode={verifyingCode}
                    isPhoneVerified={isPhoneVerified}
                    verificationMessage={verificationMessage}
                    onChangePhoneInput={handleChangePhoneInput}
                    onSendVerificationCode={handleSendVerificationCode}
                    onChangeVerificationCode={handleChangeVerificationCode}
                    onVerifyCode={handleVerifyCode}
                />
            </div>

            {/* 참가 옵션 선택 */}
            {Array.isArray(event?.event_fee_options) && event.event_fee_options.length > 0 && (
                <section className="info-card">
                    <h3 className="info-card__title">참가 옵션 선택</h3>

                    <div className="event-apply-option-list">
                        {event.event_fee_options.map((option) => {
                            const checked = String(selectedFeeOptionId) === String(option.id)

                            return (
                                <label
                                    key={option.id}
                                    className={`event-apply-option ${checked ? 'is-selected' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name="fee_option"
                                        value={option.id}
                                        checked={checked}
                                        onChange={(e) => setSelectedFeeOptionId(e.target.value)}
                                    />
                                    <span>{option.option_name}</span>
                                    <strong>{Number(option.price).toLocaleString()}원</strong>
                                </label>
                            )
                        })}
                    </div>
                </section>
            )}

            {errorMessage && (
                <div className="app-page__message">
                    <div className="form-error">{errorMessage}</div>
                </div>
            )}

            <div className="app-page__sticky-action">
                <button
                    className="btn btn--primary"
                    onClick={handleNextAction}
                    disabled={submitting}
                >
                    {submitting
                        ? '처리 중...'
                        : Array.isArray(event?.event_fee_options) && event.event_fee_options.length > 0
                            ? '옵션 선택 후 신청하기'
                            : '신청하기'}
                </button>
            </div>
        </div>
    )
}