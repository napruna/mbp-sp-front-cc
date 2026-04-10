import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useWithdraw } from '../../hooks/mypage/useWithdraw'
import '../../styles/pages/mypage/WithdrawPage.css'

export default function WithdrawPage() {
    const navigate = useNavigate()

    const {
        keepReviews,
        setKeepReviews,
        agreeNotice,
        setAgreeNotice,
        confirmText,
        setConfirmText,
        isSubmitting,
        errorMessage,
        successMessage,
        canSubmit,
        submitWithdraw,
    } = useWithdraw()

    const handleSubmit = async () => {
        const result = await submitWithdraw()

        if (result?.ok) {
            alert(
                '탈퇴 신청이 완료되었습니다.\n1주일 동안 같은 이메일로 재가입할 수 없으며, 지금 로그아웃됩니다.'
            )
            navigate('/', { replace: true })
        }
    }

    return (
        <div className="withdraw-page">
            <div className="withdraw-page__container">
                <button
                    type="button"
                    className="withdraw-page__back"
                    onClick={() => navigate(-1)}
                    aria-label="뒤로가기"
                >
                    <ArrowLeft size={22} />
                </button>

                <div className="withdraw-page__content">
                    <h1 className="withdraw-page__title">회원 탈퇴</h1>

                    <p className="withdraw-page__description">
                        탈퇴를 신청하면 즉시 로그아웃되며, 로그인과 주요 서비스 이용이
                        중단됩니다.
                        <br />
                        같은 이메일로는 1주일 동안 재가입할 수 없습니다.
                    </p>

                    <div className="withdraw-page__notice">
                        <h2 className="withdraw-page__section-title">안내 사항</h2>
                        <ul className="withdraw-page__list">
                            <li>탈퇴 취소는 지원되지 않습니다.</li>
                            <li>
                                탈퇴 신청 후 1주일 뒤 자동 삭제되며, 필요 시 운영자가 더
                                빠르게 삭제할 수 있습니다.
                            </li>
                            <li>
                                결제 이력 등 일부 정보는 법적·운영상 필요한 범위에서
                                비식별 형태로 보관될 수 있습니다.
                            </li>
                            <li>
                                후기는 선택에 따라 남길 수 있으며, 삭제를 선택하면 즉시
                                숨김 처리 후 최종 삭제 시 제거됩니다.
                            </li>
                        </ul>
                    </div>

                    <div className="withdraw-page__option-group">
                        <h2 className="withdraw-page__section-title">후기 처리 방식</h2>

                        <label className="withdraw-page__radio-card">
                            <input
                                type="radio"
                                name="keepReviews"
                                checked={keepReviews === true}
                                onChange={() => setKeepReviews(true)}
                            />
                            <div>
                                <strong>내 후기를 서비스에 남기기</strong>
                                <p>
                                    탈퇴 후 작성자 정보는 탈퇴 회원으로 처리되고, 후기는
                                    서비스에 유지됩니다.
                                </p>
                            </div>
                        </label>

                        <label className="withdraw-page__radio-card">
                            <input
                                type="radio"
                                name="keepReviews"
                                checked={keepReviews === false}
                                onChange={() => setKeepReviews(false)}
                            />
                            <div>
                                <strong>내 후기를 삭제하기</strong>
                                <p>
                                    탈퇴 신청 시 후기가 숨김 처리되며, 최종 삭제 시 함께
                                    제거됩니다.
                                </p>
                            </div>
                        </label>
                    </div>

                    <div className="withdraw-page__confirm-box">
                        <h2 className="withdraw-page__section-title">최종 확인</h2>

                        <label className="withdraw-page__checkbox">
                            <input
                                type="checkbox"
                                checked={agreeNotice}
                                onChange={(e) => setAgreeNotice(e.target.checked)}
                            />
                            <span>
                                위 안내 사항을 모두 확인했으며, 탈퇴 진행에 동의합니다.
                            </span>
                        </label>

                        <label className="withdraw-page__input-label">
                            확인을 위해 아래 입력란에 <strong>탈퇴</strong>를 입력해 주세요.
                        </label>

                        <input
                            type="text"
                            className="withdraw-page__input"
                            value={confirmText}
                            onChange={(e) => setConfirmText(e.target.value)}
                            placeholder='탈퇴'
                            maxLength={10}
                        />
                    </div>

                    {errorMessage ? (
                        <div className="withdraw-page__message withdraw-page__message--error">
                            {errorMessage}
                        </div>
                    ) : null}

                    {successMessage ? (
                        <div className="withdraw-page__message withdraw-page__message--success">
                            {successMessage}
                        </div>
                    ) : null}

                    <button
                        type="button"
                        className="withdraw-page__submit"
                        disabled={!canSubmit}
                        onClick={handleSubmit}
                    >
                        {isSubmitting ? '탈퇴 신청 중...' : '회원 탈퇴 신청'}
                    </button>
                </div>
            </div>
        </div>
    )
}