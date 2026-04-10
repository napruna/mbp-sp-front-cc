import { getProfileImageUrl } from '../../utils/profileImage'
import picUploadIcon from '../../assets/pic_upload.svg'

export default function MyProfileCard({
    user,
    profile,
    avatarUploading,
    fileInputRef,
    nicknameEditMode,
    nicknameInput,
    nicknameSaving,
    onAvatarClick,
    onAvatarChange,
    onStartNicknameEdit,
    onCancelNicknameEdit,
    onChangeNicknameInput,
    onSaveNickname,
    onOpenPhoneModal,
}) {
    return (
        <section className="mypage-card">
            <div className="section-header">
                <h2 className="section-header__title">기본정보</h2>
            </div>

            <div className="mypage-avatar-section">
                <div className="mypage-avatar-wrap">
                    <img
                        src={getProfileImageUrl(profile)}
                        alt="프로필"
                        onClick={onAvatarClick}
                        className="mypage-avatar"
                        onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = getProfileImageUrl(profile)
                        }}
                    />

                    <button
                        type="button"
                        className="mypage-avatar-upload-button"
                        onClick={onAvatarClick}
                        disabled={avatarUploading}
                        aria-label="프로필 사진 변경"
                    >
                        <img src={picUploadIcon} alt="" />
                    </button>

                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={onAvatarChange}
                    />
                </div>

                {avatarUploading ? (
                    <div className="mypage-avatar-help">업로드 중...</div>
                ) : null}
            </div>

            <div className="mypage-info-row info-row">
                <span className="mypage-info-label info-row__label">이메일</span>
                <span className="mypage-info-value info-row__value">
                    {user?.email || '-'}
                </span>
            </div>

            <div className="mypage-info-row info-row">
                <span className="mypage-info-label info-row__label">이름</span>
                <span className="mypage-info-value info-row__value">
                    {profile?.name || user?.user_metadata?.name || '-'}
                </span>
            </div>

            <div className="mypage-info-row mypage-info-row--top info-row">
                <span className="mypage-info-label info-row__label">닉네임</span>

                <div className="mypage-info-value mypage-info-value--column info-row__value">
                    {nicknameEditMode ? (
                        <div className="mypage-inline-edit">
                            <input
                                type="text"
                                className="mypage-input form-input"
                                value={nicknameInput}
                                onChange={onChangeNicknameInput}
                                placeholder="닉네임 입력"
                                maxLength={12}
                            />

                            <div className="mypage-inline-actions">
                                <button
                                    type="button"
                                    className="btn btn--primary"
                                    onClick={onSaveNickname}
                                    disabled={nicknameSaving}
                                >
                                    {nicknameSaving ? '저장 중...' : '저장'}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn--secondary"
                                    onClick={onCancelNicknameEdit}
                                    disabled={nicknameSaving}
                                >
                                    취소
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mypage-display-actions">
                            <span>{profile?.nickname || user?.user_metadata?.nickname || '-'}</span>

                            <button
                                type="button"
                                className="btn btn--secondary mypage-small-button"
                                onClick={onStartNicknameEdit}
                            >
                                수정
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="mypage-info-row mypage-info-row--top info-row">
                <span className="mypage-info-label info-row__label">전화번호</span>

                <div className="mypage-info-value mypage-info-value--column info-row__value">
                    <div className="mypage-display-actions mypage-display-actions--phone">
                        <span>{profile?.phone_number || user?.phone || '-'}</span>

                        <div className="mypage-phone-side">
                            <span
                                className={`mypage-phone-badge badge ${profile?.phone_verified ? 'badge--primary' : 'badge--neutral'
                                    }`}
                            >
                                {profile?.phone_verified ? '인증완료' : '미인증'}
                            </span>

                            <button
                                type="button"
                                className="btn btn--secondary mypage-small-button"
                                onClick={onOpenPhoneModal}
                            >
                                {profile?.phone_number ? '변경' : '등록'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}