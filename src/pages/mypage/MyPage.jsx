import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut } from '../../services/mypage/myPageService'
import useMyPageData from '../../hooks/mypage/useMyPageData'
import useMyPhoneVerification from '../../hooks/mypage/useMyPhoneVerification'
import useMyNicknameEdit from '../../hooks/mypage/useMyNicknameEdit'
import useMyAvatarUpload from '../../hooks/mypage/useMyAvatarUpload'
import useMyPasswordChange from '../../hooks/mypage/useMyPasswordChange'
import {
    MyProfileCard,
    MyApplicationList,
    MyPhoneVerifyModal,
    MyPasswordModal,
} from '../../components/mypage/index.js'
import '../../styles/pages/mypage/MyPage.css'

export default function MyPage() {
    const navigate = useNavigate()

    const [message, setMessage] = useState('')
    const [passwordModalOpen, setPasswordModalOpen] = useState(false)
    const fileInputRef = useRef(null)

    const {
        loading,
        profileData,
        applications,
        errorMessage,
        setProfileData,
        setErrorMessage,
    } = useMyPageData({
        navigate,
        setMessage,
    })

    const {
        phoneModalOpen,
        phoneInput,
        verificationCode,
        sendingCode,
        verifyingCode,
        isPhoneVerified,
        phoneModalMessage,
        phoneModalError,
        openPhoneModal,
        closePhoneModal,
        handleChangePhoneInput,
        handleChangeVerificationCode,
        handleSendVerificationCode,
        handleVerifyCode,
    } = useMyPhoneVerification({
        navigate,
        setProfileData,
        setMessage,
    })

    const {
        nicknameEditMode,
        nicknameInput,
        nicknameSaving,
        handleStartNicknameEdit,
        handleCancelNicknameEdit,
        handleChangeNicknameInput,
        handleSaveNickname,
    } = useMyNicknameEdit({
        profile: profileData?.profile,
        setProfileData,
        setMessage,
        setErrorMessage,
    })

    const {
        avatarUploading,
        handleAvatarUpload,
    } = useMyAvatarUpload({
        profile: profileData?.profile,
        setProfileData,
        setMessage,
        setErrorMessage,
    })

    const {
        currentPassword,
        newPassword,
        confirmPassword,
        passwordLoading,
        handleChangeCurrentPasswordInput,
        handleChangeNewPasswordInput,
        handleChangeConfirmPasswordInput,
        handleSubmitPasswordChange,
        resetPasswordForm,
    } = useMyPasswordChange({
        setMessage,
        setErrorMessage,
    })

    const handleAvatarClick = () => {
        if (avatarUploading) return
        fileInputRef.current?.click()
    }

    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0]
        await handleAvatarUpload(file, fileInputRef)
    }

    const handleLogout = async () => {
        try {
            await signOut()
            navigate('/')
        } catch (error) {
            console.error('로그아웃 실패:', error)
            setErrorMessage('로그아웃에 실패했습니다.')
        }
    }

    const openPasswordModal = () => {
        setMessage('')
        setErrorMessage('')
        setPasswordModalOpen(true)
    }

    const closePasswordModal = () => {
        setPasswordModalOpen(false)
        resetPasswordForm()
    }

    const handleSubmitPasswordChangeWithClose = async (e) => {
        const success = await handleSubmitPasswordChange(e)

        if (!success) return

        setTimeout(() => {
            setPasswordModalOpen(false)
            resetPasswordForm()
        }, 300)
    }

    if (loading) {
        return (
            <div className="mypage-page">
                <div className="mypage-container">
                    <div className="empty-state">
                        <p className="empty-state__title">마이페이지를 불러오는 중입니다.</p>
                        <p className="empty-state__description">잠시만 기다려주세요.</p>
                    </div>
                </div>
            </div>
        )
    }

    const user = profileData?.user
    const profile = profileData?.profile

    return (
        <div className="mypage-page">
            <div className="mypage-container">
                <div className="page-header">
                    <h1 className="page-title">마이페이지</h1>
                    <p className="page-subtitle">내 정보와 신청 내역을 확인하세요</p>
                </div>

                {errorMessage ? (
                    <div className="mypage-card">
                        <p className="form-error">{errorMessage}</p>
                    </div>
                ) : null}

                {message ? (
                    <div className="mypage-card">
                        <p className="mypage-message">{message}</p>
                    </div>
                ) : null}

                <MyProfileCard
                    user={user}
                    profile={profile}
                    avatarUploading={avatarUploading}
                    fileInputRef={fileInputRef}
                    nicknameEditMode={nicknameEditMode}
                    nicknameInput={nicknameInput}
                    nicknameSaving={nicknameSaving}
                    onAvatarClick={handleAvatarClick}
                    onAvatarChange={handleAvatarChange}
                    onStartNicknameEdit={handleStartNicknameEdit}
                    onCancelNicknameEdit={handleCancelNicknameEdit}
                    onChangeNicknameInput={handleChangeNicknameInput}
                    onSaveNickname={handleSaveNickname}
                    onOpenPhoneModal={() => openPhoneModal(profile)}
                />

                <section className="mypage-card">
                    <div className="mypage-account-actions">
                        <button
                            type="button"
                            className="mypage-secondary-button"
                            onClick={openPasswordModal}
                        >
                            비밀번호 변경
                        </button>

                        <button
                            type="button"
                            className="mypage-danger-text-button"
                            onClick={() => navigate('/withdraw')}
                        >
                            탈퇴하기
                        </button>
                    </div>
                </section>

                <div className="mypage-application-header">
                    <h2 className="section-header__title">신청 대회</h2>

                    <button
                        type="button"
                        className="mypage-application-more-button"
                        onClick={() => navigate('/mypage/applications')}
                    >
                        더보기
                    </button>
                </div>

                <MyApplicationList
                    applications={applications}
                    onClickEvent={(eventId) => navigate(`/events/${eventId}`)}
                />

                <section className="mypage-actions">
                    <button
                        type="button"
                        className="mypage-logout-button btn btn--secondary"
                        onClick={handleLogout}
                    >
                        로그아웃
                    </button>
                </section>
            </div>

            <MyPhoneVerifyModal
                open={phoneModalOpen}
                phoneInput={phoneInput}
                verificationCode={verificationCode}
                sendingCode={sendingCode}
                verifyingCode={verifyingCode}
                isPhoneVerified={isPhoneVerified}
                phoneModalMessage={phoneModalMessage}
                phoneModalError={phoneModalError}
                onClose={closePhoneModal}
                onChangePhoneInput={handleChangePhoneInput}
                onChangeVerificationCode={handleChangeVerificationCode}
                onSendCode={handleSendVerificationCode}
                onVerifyCode={handleVerifyCode}
            />

            <MyPasswordModal
                open={passwordModalOpen}
                currentPassword={currentPassword}
                newPassword={newPassword}
                confirmPassword={confirmPassword}
                passwordLoading={passwordLoading}
                onClose={closePasswordModal}
                onChangeCurrentPassword={handleChangeCurrentPasswordInput}
                onChangeNewPassword={handleChangeNewPasswordInput}
                onChangeConfirmPassword={handleChangeConfirmPasswordInput}
                onSubmit={handleSubmitPasswordChangeWithClose}
            />
        </div>
    )
}