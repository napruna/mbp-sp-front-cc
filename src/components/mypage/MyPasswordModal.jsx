import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import '../../styles/components/mypage/MyPasswordModal.css'

export default function MyPasswordModal({
    open,
    currentPassword,
    newPassword,
    confirmPassword,
    passwordLoading,
    onClose,
    onChangeCurrentPassword,
    onChangeNewPassword,
    onChangeConfirmPassword,
    onSubmit,
}) {
    const [showCurrentPassword, setShowCurrentPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    if (!open) return null

    return (
        <div className="mypage-modal-overlay" onClick={onClose}>
            <div
                className="mypage-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mypage-modal__header">
                    <h2 className="mypage-modal__title">비밀번호 변경</h2>
                    <button
                        type="button"
                        className="mypage-modal__close"
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        ✕
                    </button>
                </div>

                <form className="mypage-password-form" onSubmit={onSubmit}>
                    <div className="mypage-password-field">
                        <input
                            type={showCurrentPassword ? 'text' : 'password'}
                            placeholder="현재 비밀번호 입력"
                            value={currentPassword}
                            onChange={onChangeCurrentPassword}
                            className="mypage-input form-input mypage-password-input"
                        />
                        <button
                            type="button"
                            className="mypage-password-toggle"
                            onClick={() => setShowCurrentPassword((prev) => !prev)}
                            aria-label={showCurrentPassword ? '현재 비밀번호 숨기기' : '현재 비밀번호 보기'}
                        >
                            {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div className="mypage-password-field">
                        <input
                            type={showNewPassword ? 'text' : 'password'}
                            placeholder="새 비밀번호 입력"
                            value={newPassword}
                            onChange={onChangeNewPassword}
                            className="mypage-input form-input mypage-password-input"
                        />
                        <button
                            type="button"
                            className="mypage-password-toggle"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            aria-label={showNewPassword ? '새 비밀번호 숨기기' : '새 비밀번호 보기'}
                        >
                            {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div className="mypage-password-field">
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder="새 비밀번호 다시 입력"
                            value={confirmPassword}
                            onChange={onChangeConfirmPassword}
                            className="mypage-input form-input mypage-password-input"
                        />
                        <button
                            type="button"
                            className="mypage-password-toggle"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={showConfirmPassword ? '새 비밀번호 확인 숨기기' : '새 비밀번호 확인 보기'}
                        >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <button
                        type="submit"
                        className="mypage-primary-button btn btn--primary"
                        disabled={passwordLoading}
                    >
                        {passwordLoading ? '변경 중...' : '비밀번호 변경'}
                    </button>
                </form>
            </div>
        </div>
    )
}