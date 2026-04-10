import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useLogin } from '../../hooks/auth/useLogin'
import '../../styles/pages/auth/LoginPage.css'
import logoImage from '../../assets/logo.png'
import googleLoginImage from '../../assets/google.png'
import kakaoLoginImage from '../../assets/kakao.png'

export default function LoginPage() {
    const navigate = useNavigate()

    const {
        email,
        setEmail,
        password,
        setPassword,
        rememberEmail,
        setRememberEmail,
        showPassword,
        setShowPassword,
        loading,
        errorMessage,
        handleEmailLogin,
        handleGoogleLogin,
        handleKakaoLogin,
    } = useLogin()

    const onSubmit = async (e) => {
        e.preventDefault()

        const result = await handleEmailLogin()
        if (result.ok) {
            navigate('/')
        }
    }

    const onGoogleLogin = async () => {
        await handleGoogleLogin()
    }

    const onKakaoLogin = async () => {
        await handleKakaoLogin()
    }

    return (
        <div className="login-page-v2">
            <div className="login-page-v2__card">
                <div className="login-page-v2__brand">
                    <div className="login-page-v2__logo-box">
                        <img
                            src={logoImage}
                            alt="문밖플레이 로고"
                            className="login-page-v2__logo-image"
                        />
                    </div>

                    <h1 className="login-page-v2__title">문밖플레이</h1>
                    <p className="login-page-v2__subtitle">당신의 아웃도어가 시작되는 곳</p>
                </div>

                <form className="login-page-v2__form" onSubmit={onSubmit}>
                    <div className="form-section">
                        <label className="form-label form-label--required">이메일</label>
                        <div className="login-page-v2__input-wrap">
                            <Mail size={18} className="login-page-v2__input-icon" />
                            <input
                                className="form-input login-page-v2__input"
                                type="email"
                                placeholder="example@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <label className="form-label form-label--required">비밀번호</label>
                        <div className="login-page-v2__input-wrap">
                            <Lock size={18} className="login-page-v2__input-icon" />
                            <input
                                className="form-input login-page-v2__input login-page-v2__input--with-button"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="비밀번호를 입력하세요"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                className="login-page-v2__eye-button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <label className="login-page-v2__remember-row">
                        <input
                            type="checkbox"
                            checked={rememberEmail}
                            onChange={(e) => setRememberEmail(e.target.checked)}
                        />
                        <span>아이디 저장</span>
                    </label>

                    {errorMessage && <p className="form-error">{errorMessage}</p>}

                    <div className="form-actions">
                        <button type="submit" className="btn btn--primary" disabled={loading}>
                            {loading ? '로그인 중...' : '로그인'}
                        </button>
                    </div>
                </form>

                <button
                    type="button"
                    className="login-page-v2__text-link"
                    onClick={() => alert('비밀번호 찾기는 다음 단계에서 구현합니다.')}
                >
                    비밀번호를 잊으셨나요?
                </button>

                <div className="login-page-v2__divider">
                    <span />
                    <em>또는</em>
                    <span />
                </div>

                <div className="login-page-v2__social-row">
                    <button
                        type="button"
                        className="login-page-v2__social-image-button login-page-v2__social-image-button--kakao"
                        onClick={onKakaoLogin}
                        disabled={loading}
                        aria-label="카카오로 로그인"
                    >
                        <img
                            src={kakaoLoginImage}
                            alt="카카오 로그인"
                            className="login-page-v2__social-image"
                        />
                    </button>

                    <button
                        type="button"
                        className="login-page-v2__social-image-button login-page-v2__social-image-button--google"
                        onClick={onGoogleLogin}
                        disabled={loading}
                        aria-label="구글로 로그인"
                    >
                        <img
                            src={googleLoginImage}
                            alt="구글 로그인"
                            className="login-page-v2__social-image"
                        />
                    </button>
                </div>

                <p className="login-page-v2__signup-row">
                    계정이 없으신가요?{' '}
                    <button
                        type="button"
                        className="login-page-v2__signup-link"
                        onClick={() => navigate('/signup')}
                    >
                        회원가입
                    </button>
                </p>
            </div>
        </div>
    )
}