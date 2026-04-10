import '../../styles/components/events/EventApplyPhoneSection.css'

export default function EventApplyPhoneSection({
    phoneInput,
    verificationCode,
    sendingCode,
    verifyingCode,
    isPhoneVerified,
    verificationMessage,
    onChangePhoneInput,
    onSendVerificationCode,
    onChangeVerificationCode,
    onVerifyCode,
}) {
    return (
        <section className="event-apply-phone-section">
            <h3 className="event-apply-phone-section__title">연락처</h3>

            <div className="event-apply-phone-section__row">
                <input
                    className="form-input"
                    value={phoneInput}
                    onChange={onChangePhoneInput}
                    placeholder="010-1234-5678"
                />

                <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={onSendVerificationCode}
                    disabled={sendingCode || verifyingCode}
                >
                    {sendingCode ? '발송 중...' : '인증번호 받기'}
                </button>
            </div>

            {isPhoneVerified ? (
                <div className="event-apply-phone-section__help event-apply-phone-section__help--success">
                    승인된 번호입니다.
                </div>
            ) : (
                <>
                    <div className="event-apply-phone-section__row">
                        <input
                            className="form-input"
                            value={verificationCode}
                            onChange={onChangeVerificationCode}
                            placeholder="인증번호 6자리 입력"
                        />

                        <button
                            type="button"
                            className="btn btn--primary"
                            onClick={onVerifyCode}
                            disabled={sendingCode || verifyingCode}
                        >
                            {verifyingCode ? '확인 중...' : '인증 확인'}
                        </button>
                    </div>

                    <div className="event-apply-phone-section__help">
                        문자로 받은 6자리 인증번호를 입력해주세요.
                    </div>
                </>
            )}

            {verificationMessage ? (
                <div
                    className={`event-apply-phone-section__help ${isPhoneVerified ? 'event-apply-phone-section__help--success' : ''
                        }`}
                >
                    {verificationMessage}
                </div>
            ) : null}
        </section>
    )
}