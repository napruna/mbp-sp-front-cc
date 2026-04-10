import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, ChevronRight, MapPin } from 'lucide-react'
import {
    SIGNUP_INTEREST_OPTIONS,
    SIGNUP_DISTANCE_OPTIONS,
    SIGNUP_REGION_OPTIONS,
    SIGNUP_EXPERIENCE_OPTIONS,
    getSignupYears,
    getSignupMonths,
} from '../../services/auth/signupService'
import { useSignup } from '../../hooks/auth/useSignup'
import '../../styles/pages/auth/SignupPage.css'

export default function SignupPage() {
    const navigate = useNavigate()

    const {
        step,
        setStep,
        loading,
        errorMessage,
        setErrorMessage,
        showPassword,
        setShowPassword,
        showPasswordConfirm,
        setShowPasswordConfirm,
        emailCheckMessage,
        emailCheckPassed,
        form,
        days,
        updateForm,
        toggleArrayValue,
        handleEmailDuplicateCheck,
        handleStep1Next,
        handleStep2Next,
        handleStep3Next,
        handleStep4Next,
        handleFinalSubmit,
    } = useSignup()

    function handleBack() {
        if (step === 1) {
            navigate('/login')
            return
        }

        setErrorMessage('')
        setStep((prev) => prev - 1)
    }

    function handleUseCurrentLocation() {
        updateForm('activityRegion', '현재 위치 사용')
    }

    return (
        <div className="signup-page-v2">
            <div className="signup-page-v2__card">
                {step !== 6 && (
                    <button
                        type="button"
                        className="signup-page-v2__back-button"
                        onClick={handleBack}
                    >
                        <ArrowLeft size={22} />
                    </button>
                )}

                {step >= 2 && step <= 5 && (
                    <div className="signup-page-v2__step-dots">
                        {[1, 2, 3, 4].map((dot) => (
                            <span
                                key={dot}
                                className={`signup-page-v2__step-dot ${step - 1 === dot ? 'active' : ''}`}
                            />
                        ))}
                    </div>
                )}

                {step === 1 && (
                    <div className="signup-page-v2__step-section">
                        <div className="page-header">
                            <h1 className="page-title">회원가입</h1>
                            <p className="page-subtitle">문밖플레이와 함께 시작하세요</p>
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">이름</label>
                            <input
                                className="form-input"
                                type="text"
                                placeholder="이름을 입력하세요"
                                value={form.name}
                                onChange={(e) => updateForm('name', e.target.value)}
                            />
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">이메일</label>
                            <div className="form-row">
                                <input
                                    className="form-input"
                                    type="email"
                                    placeholder="example@email.com"
                                    value={form.email}
                                    onChange={(e) => {
                                        updateForm('email', e.target.value)
                                    }}
                                />
                                <button
                                    type="button"
                                    className="btn btn--secondary btn--md"
                                    onClick={handleEmailDuplicateCheck}
                                    disabled={loading}
                                >
                                    {loading ? '확인 중...' : '중복확인'}
                                </button>
                            </div>

                            {emailCheckMessage && (
                                <p
                                    className={`signup-page-v2__email-check-message ${emailCheckPassed
                                            ? 'signup-page-v2__email-check-message--success'
                                            : 'signup-page-v2__email-check-message--error'
                                        }`}
                                >
                                    {emailCheckMessage}
                                </p>
                            )}
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">비밀번호</label>
                            <div className="signup-page-v2__password-wrap">
                                <input
                                    className="form-input signup-page-v2__password-input"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="영문, 숫자, 특수문자 포함 8자 이상"
                                    value={form.password}
                                    onChange={(e) => updateForm('password', e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="signup-page-v2__eye-button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">비밀번호 확인</label>
                            <div className="signup-page-v2__password-wrap">
                                <input
                                    className="form-input signup-page-v2__password-input"
                                    type={showPasswordConfirm ? 'text' : 'password'}
                                    placeholder="비밀번호를 다시 입력하세요"
                                    value={form.passwordConfirm}
                                    onChange={(e) => updateForm('passwordConfirm', e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="signup-page-v2__eye-button"
                                    onClick={() => setShowPasswordConfirm((prev) => !prev)}
                                    aria-label={showPasswordConfirm ? '비밀번호 숨기기' : '비밀번호 보기'}
                                >
                                    {showPasswordConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">연락처</label>
                            <input
                                className="form-input"
                                type="text"
                                placeholder="010-1234-5678"
                                value={form.phoneNumber}
                                onChange={(e) => updateForm('phoneNumber', e.target.value)}
                            />
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">생년월일</label>
                            <div className="signup-page-v2__birth-row">
                                <select
                                    className="form-select"
                                    value={form.birthYear}
                                    onChange={(e) => updateForm('birthYear', e.target.value)}
                                >
                                    <option value="">년도</option>
                                    {getSignupYears().map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    className="form-select"
                                    value={form.birthMonth}
                                    onChange={(e) => updateForm('birthMonth', e.target.value)}
                                >
                                    <option value="">월</option>
                                    {getSignupMonths().map((month) => (
                                        <option key={month} value={month}>
                                            {month}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    className="form-select"
                                    value={form.birthDay}
                                    onChange={(e) => updateForm('birthDay', e.target.value)}
                                >
                                    <option value="">일</option>
                                    {days.map((day) => (
                                        <option key={day} value={day}>
                                            {day}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-section">
                            <label className="form-label form-label--required">성별</label>
                            <div className="signup-page-v2__gender-row">
                                <button
                                    type="button"
                                    className={`signup-page-v2__choice-button ${form.gender === '남성' ? 'selected' : ''}`}
                                    onClick={() => updateForm('gender', '남성')}
                                >
                                    남성
                                </button>
                                <button
                                    type="button"
                                    className={`signup-page-v2__choice-button ${form.gender === '여성' ? 'selected' : ''}`}
                                    onClick={() => updateForm('gender', '여성')}
                                >
                                    여성
                                </button>
                            </div>
                        </div>

                        <div className="signup-page-v2__agree-list">
                            <div className="signup-page-v2__agree-item">
                                <label className="signup-page-v2__agree-left">
                                    <input
                                        type="checkbox"
                                        checked={form.agreeService}
                                        onChange={(e) => updateForm('agreeService', e.target.checked)}
                                    />
                                    <span>
                                        <em>[필수]</em> 서비스 이용약관 동의
                                    </span>
                                </label>
                                <Link to="/terms" className="signup-page-v2__agree-link">
                                    <ChevronRight size={18} />
                                </Link>
                            </div>

                            <div className="signup-page-v2__agree-item">
                                <label className="signup-page-v2__agree-left">
                                    <input
                                        type="checkbox"
                                        checked={form.agreePrivacy}
                                        onChange={(e) => updateForm('agreePrivacy', e.target.checked)}
                                    />
                                    <span>
                                        <em>[필수]</em> 개인정보 처리방침 동의
                                    </span>
                                </label>
                                <Link to="/privacy" className="signup-page-v2__agree-link">
                                    <ChevronRight size={18} />
                                </Link>
                            </div>

                            <label className="signup-page-v2__agree-item">
                                <div className="signup-page-v2__agree-left">
                                    <input
                                        type="checkbox"
                                        checked={form.agreeMarketing}
                                        onChange={(e) => updateForm('agreeMarketing', e.target.checked)}
                                    />
                                    <span>[선택] 마케팅 정보 수신 동의</span>
                                </div>
                                <span className="signup-page-v2__agree-placeholder">
                                    <ChevronRight size={18} />
                                </span>
                            </label>
                        </div>

                        {errorMessage && <p className="form-error">{errorMessage}</p>}

                        <div className="form-actions">
                            <button type="button" className="btn btn--primary" onClick={handleStep1Next}>
                                다음
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="signup-page-v2__step-section signup-page-v2__option-step">
                        <h2 className="signup-page-v2__center-title">
                            어떤 종목에
                            <br />
                            관심이 있으신가요?
                        </h2>
                        <p className="signup-page-v2__center-subtitle">최소 1개를 선택해주세요</p>

                        <div className="signup-page-v2__option-list">
                            {SIGNUP_INTEREST_OPTIONS.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    className={`signup-page-v2__option-card ${form.interests.includes(item.value) ? 'selected' : ''}`}
                                    onClick={() => toggleArrayValue('interests', item.value)}
                                >
                                    <div className="signup-page-v2__option-card-left">
                                        <span className="signup-page-v2__emoji">{item.emoji}</span>
                                        <span>{item.value}</span>
                                    </div>
                                    {item.badge && <span className="signup-page-v2__badge">{item.badge}</span>}
                                </button>
                            ))}
                        </div>

                        {errorMessage && <p className="form-error">{errorMessage}</p>}

                        <button
                            type="button"
                            className="btn btn--primary signup-page-v2__bottom-button"
                            onClick={handleStep2Next}
                        >
                            다음
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <div className="signup-page-v2__step-section signup-page-v2__option-step">
                        <h2 className="signup-page-v2__center-title">
                            주로 어떤 거리를
                            <br />
                            뛰시나요?
                        </h2>
                        <p className="signup-page-v2__center-subtitle">여러 개 선택 가능해요</p>

                        <div className="signup-page-v2__grid-options">
                            {SIGNUP_DISTANCE_OPTIONS.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    className={`signup-page-v2__grid-card ${form.distances.includes(item.value) ? 'selected' : ''}`}
                                    onClick={() => toggleArrayValue('distances', item.value)}
                                >
                                    <strong>{item.value}</strong>
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        {errorMessage && <p className="form-error">{errorMessage}</p>}

                        <button
                            type="button"
                            className="btn btn--primary signup-page-v2__bottom-button"
                            onClick={handleStep3Next}
                        >
                            다음
                        </button>
                    </div>
                )}

                {step === 4 && (
                    <div className="signup-page-v2__step-section signup-page-v2__option-step">
                        <h2 className="signup-page-v2__center-title">
                            주로 어디에서
                            <br />
                            활동하시나요?
                        </h2>
                        <p className="signup-page-v2__center-subtitle">근처 대회를 추천해드릴게요</p>

                        <button
                            type="button"
                            className={`signup-page-v2__location-card ${form.activityRegion === '현재 위치 사용' ? 'selected blue' : ''}`}
                            onClick={handleUseCurrentLocation}
                        >
                            <div className="signup-page-v2__location-card-left">
                                <MapPin size={18} />
                                <div>
                                    <strong>현재 위치 사용</strong>
                                    <span>서울 강남구</span>
                                </div>
                            </div>
                        </button>

                        <div className="signup-page-v2__grid-options signup-page-v2__grid-options--small-gap">
                            {SIGNUP_REGION_OPTIONS.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    className={`signup-page-v2__grid-card signup-page-v2__grid-card--region ${form.activityRegion === item.value ? 'selected' : ''
                                        }`}
                                    onClick={() => updateForm('activityRegion', item.value)}
                                >
                                    <strong>{item.value}</strong>
                                </button>
                            ))}
                        </div>

                        {errorMessage && <p className="form-error">{errorMessage}</p>}

                        <button
                            type="button"
                            className="btn btn--primary signup-page-v2__bottom-button"
                            onClick={handleStep4Next}
                        >
                            다음
                        </button>
                    </div>
                )}

                {step === 5 && (
                    <div className="signup-page-v2__step-section signup-page-v2__option-step">
                        <h2 className="signup-page-v2__center-title">
                            마지막이에요!
                            <br />
                            경험 수준을 알려주세요
                        </h2>
                        <p className="signup-page-v2__center-subtitle">맞춤 추천에 활용돼요</p>

                        <div className="signup-page-v2__option-list">
                            {SIGNUP_EXPERIENCE_OPTIONS.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    className={`signup-page-v2__option-card signup-page-v2__option-card--vertical ${form.experienceLevel === item.value ? 'selected' : ''
                                        }`}
                                    onClick={() => updateForm('experienceLevel', item.value)}
                                >
                                    <div className="signup-page-v2__option-card-left">
                                        <span className="signup-page-v2__emoji">{item.emoji}</span>
                                        <div className="signup-page-v2__option-texts">
                                            <strong>{item.value}</strong>
                                            <span>{item.desc}</span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {errorMessage && <p className="form-error">{errorMessage}</p>}

                        <button
                            type="button"
                            className="btn btn--primary signup-page-v2__bottom-button"
                            onClick={handleFinalSubmit}
                            disabled={loading}
                        >
                            {loading ? '가입 중...' : '시작하기'}
                        </button>
                    </div>
                )}

                {step === 6 && (
                    <div className="signup-page-v2__complete-section">
                        <div className="signup-page-v2__trophy">🏆</div>
                        <h2 className="signup-page-v2__complete-title">환영합니다!</h2>
                        <p className="signup-page-v2__complete-desc">
                            {form.name || '회원'}님과 함께하게 되어 기쁩니다!
                            <br />
                            이메일로 인증 메일을 보냈습니다.
                            <br />
                            인증 후 로그인해주세요.
                        </p>

                        <div className="signup-page-v2__complete-menu">
                            <button
                                type="button"
                                className="signup-page-v2__complete-card"
                                onClick={() => navigate('/events')}
                            >
                                <span>🏃 내게 맞는 대회 찾기</span>
                                <ChevronRight size={18} />
                            </button>

                            <button
                                type="button"
                                className="signup-page-v2__complete-card"
                                onClick={() => navigate('/buddy')}
                            >
                                <span>👥 운동 친구 찾기</span>
                                <ChevronRight size={18} />
                            </button>

                            <button
                                type="button"
                                className="signup-page-v2__complete-card"
                                onClick={() => navigate('/community')}
                            >
                                <span>💬 커뮤니티 둘러보기</span>
                                <ChevronRight size={18} />
                            </button>

                            <button
                                type="button"
                                className="btn btn--secondary"
                                onClick={() => navigate('/')}
                            >
                                홈으로 가기
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}