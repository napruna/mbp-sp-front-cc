export default function MyPhoneVerifyModal({
    open,
    phoneInput,
    verificationCode,
    sendingCode,
    verifyingCode,
    isPhoneVerified,
    phoneModalMessage,
    phoneModalError,
    onClose,
    onChangePhoneInput,
    onChangeVerificationCode,
    onSendCode,
    onVerifyCode,
}) {
    if (!open) return null

    return (
        <div className="mypage-modal-overlay" onClick={onClose}>
            <div className="mypage-modal" onClick={(e) => e.stopPropagation()}>
                <div className="mypage-modal-header">
                    <h3 className="mypage-modal-title">전화번호 변경</h3>

                    <button
                        type="button"
                        className="mypage-modal-close"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                <div className="mypage-modal-body">
                    <div className="mypage-modal-group">
                        <label className="mypage-modal-label">전화번호</label>

                        <div className="mypage-phone-row">
                            <input
                                className="form-input"
                                value={phoneInput}
                                onChange={onChangePhoneInput}
                                placeholder="010-1234-5678"
                            />

                            <button
                                type="button"
                                className="btn btn--secondary"
                                onClick={onSendCode}
                                disabled={sendingCode || verifyingCode}
                            >
                                {sendingCode ? '발송 중...' : '인증번호 받기'}
                            </button>
                        </div>
                    </div>

                    {isPhoneVerified ? (
                        <div className="mypage-help success">현재 승인된 번호입니다.</div>
                    ) : (
                        <>
                            <div className="mypage-modal-group">
                                <label className="mypage-modal-label">인증번호</label>

                                <div className="mypage-phone-row">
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
                            </div>

                            <div className="mypage-help">
                                문자로 받은 6자리 인증번호를 입력해주세요.
                            </div>
                        </>
                    )}

                    {phoneModalMessage ? (
                        <div className={`mypage-help ${isPhoneVerified ? 'success' : ''}`}>
                            {phoneModalMessage}
                        </div>
                    ) : null}

                    {phoneModalError ? (
                        <div className="form-error">{phoneModalError}</div>
                    ) : null}
                </div>
            </div>
        </div>
    )
}