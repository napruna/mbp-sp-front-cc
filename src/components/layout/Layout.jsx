import { Outlet, Link } from 'react-router-dom'
import Header from './Header'
import BottomTab from './BottomTab'
import '../../styles/layout/Layout.css'

export default function Layout() {
    return (
        <div className="app-shell">
            <div className="app-container">
                <Header />

                <main className="app-main" role="main">
                    <Outlet />
                </main>

                <footer className="app-footer">
                    <div className="app-footer__inner">
                        <div className="app-footer__brand">문밖플레이</div>
                        <div className="app-footer__info">대표자명: 이종빈</div>
                        <div className="app-footer__info">사업자등록번호: 127-88-02941</div>
                        <div className="app-footer__info">
                            사업장 주소: 서울시 노원구 화랑로 815 제1실습관 5층 5012호
                        </div>
                        <div className="app-footer__info">대표번호: 02-939-4028</div>
                        <div className="app-footer__info">e-mail: munbakplay@gmail.com</div>

                        <div className="app-footer__links">
                            <Link to="/terms" className="app-footer__link">
                                이용약관
                            </Link>
                            <Link to="/privacy" className="app-footer__link">
                                개인정보처리방침
                            </Link>
                        </div>

                        <div className="app-footer__copy">
                            © 2026 문밖플레이. All rights reserved.
                        </div>
                    </div>
                </footer>

                <BottomTab />
            </div>
        </div>
    )
}