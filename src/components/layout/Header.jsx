import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import adminIcon from '../../assets/top_admin.svg'
import searchIcon from '../../assets/top_search.svg'
import notiIcon from '../../assets/top_noti.svg'
import myIcon from '../../assets/top_my.svg'
import '../../styles/layout/Header.css'

export default function Header() {
    const navigate = useNavigate()
    const { user, role, loading } = useAuth()

    const normalizedRole = String(role || '').toUpperCase()
    const isAdmin = normalizedRole === 'ADMIN'

    function handleLogoClick() {
        navigate('/')
    }

    function handleAdminClick() {
        navigate('/admin')
    }

    function handleSearchClick() {
        navigate('/events')
    }

    function handleProfileClick() {
        if (loading) return

        if (!user) {
            navigate('/login')
            return
        }

        navigate('/mypage')
    }

    function handleNotificationClick() {
        alert('알림 기능은 다음 단계에서 구현합니다.')
    }

    return (
        <header className="header">
            <button
                type="button"
                className="header__logo-button"
                onClick={handleLogoClick}
                aria-label="홈으로 이동"
            >
                <span className="header__logo">문밖플레이</span>
            </button>

            <div className="header__icon-group">
                {isAdmin && (
                    <button
                        type="button"
                        className="header__icon-button"
                        onClick={handleAdminClick}
                        title="관리자"
                        aria-label="관리자 페이지로 이동"
                    >
                        <img src={adminIcon} alt="" aria-hidden="true" className="header__icon-img" />
                    </button>
                )}

                <button
                    type="button"
                    className="header__icon-button"
                    onClick={handleSearchClick}
                    title="대회 찾기"
                    aria-label="대회 찾기"
                >
                    <img src={searchIcon} alt="" aria-hidden="true" className="header__icon-img" />
                </button>

                <button
                    type="button"
                    className="header__icon-button"
                    onClick={handleNotificationClick}
                    title="알림"
                    aria-label="알림"
                >
                    <img src={notiIcon} alt="" aria-hidden="true" className="header__icon-img" />
                </button>

                <button
                    type="button"
                    className="header__icon-button"
                    onClick={handleProfileClick}
                    title={loading ? '로딩 중' : user ? '마이페이지' : '로그인'}
                    aria-label={
                        loading
                            ? '사용자 정보 확인 중'
                            : user
                                ? '마이페이지로 이동'
                                : '로그인으로 이동'
                    }
                    disabled={loading}
                >
                    <img src={myIcon} alt="" aria-hidden="true" className="header__icon-img" />
                </button>
            </div>
        </header>
    )
}