import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import '../../styles/layout/BottomTab.css'

export default function BottomTab() {
    const navigate = useNavigate()
    const location = useLocation()
    const { user, loading } = useAuth()

    const menus = [
        { label: '홈', path: '/', requiresAuth: false },
        { label: '대회찾기', path: '/events', requiresAuth: false },
        { label: '버디찾기', path: '/buddy', requiresAuth: true },
        { label: '캘린더', path: '/calendar', requiresAuth: true },
        { label: '커뮤니티', path: '/community', requiresAuth: false },
    ]

    function isActive(path) {
        if (path === '/') {
            return location.pathname === '/'
        }

        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        )
    }

    function handleMenuClick(menu) {
        if (loading) return

        if (menu.requiresAuth && !user) {
            navigate('/login')
            return
        }

        navigate(menu.path)
    }

    return (
        <footer className="bottom-tab-wrap">
            <nav className="bottom-tab" aria-label="하단 메뉴">
                {menus.map((menu) => {
                    const active = isActive(menu.path)

                    return (
                        <button
                            key={menu.path}
                            type="button"
                            className={`bottom-tab__button ${active ? 'bottom-tab__button--active' : ''
                                }`}
                            onClick={() => handleMenuClick(menu)}
                            aria-current={active ? 'page' : undefined}
                            disabled={loading}
                        >
                            {menu.label}
                        </button>
                    )
                })}
            </nav>
        </footer>
    )
}