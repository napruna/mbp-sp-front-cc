import { useNavigate } from 'react-router-dom'
import '../../styles/pages/admin/AdminPage.css'

export default function AdminPage() {
    const navigate = useNavigate()

    function handleMovePartners() {
        navigate('/admin/partners')
    }

    function handleMoveEvents() {
        navigate('/admin/events')
    }

    function handleMoveWithdrawRequests() {
        navigate('/admin/withdraw-requests')
    }

    return (
        <div className="admin-page">
            <div className="admin-page__header">
                <h1 className="admin-page__title">관리자</h1>
                <p className="admin-page__description">
                    파트너와 대회 정보를 등록하고 관리할 수 있습니다.
                </p>
            </div>

            <div className="admin-page__grid">
                <button
                    type="button"
                    className="admin-page__card"
                    onClick={handleMovePartners}
                >
                    <div className="admin-page__card-title">파트너 관리</div>
                    <div className="admin-page__card-desc">
                        파트너 목록 조회 및 등록
                    </div>
                </button>

                <button
                    type="button"
                    className="admin-page__card"
                    onClick={handleMoveEvents}
                >
                    <div className="admin-page__card-title">대회 관리</div>
                    <div className="admin-page__card-desc">
                        대회 목록 조회 및 등록
                    </div>
                </button>

                <button
                    type="button"
                    className="admin-page__card"
                    onClick={handleMoveWithdrawRequests}
                >
                    <div className="admin-page__card-title">
                        탈퇴 신청 승인 관리
                    </div>
                    <div className="admin-page__card-desc">
                        탈퇴 신청 목록 조회 및 즉시 삭제 승인
                    </div>
                </button>
            </div>
        </div>
    )
}