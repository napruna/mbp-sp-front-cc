import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { MyApplicationList } from '../../components/mypage'
import {
    getCurrentUserProfile,
    getMyApplications,
} from '../../services/mypage/myPageService'
import '../../styles/pages/mypage/MyApplicationsPage.css'

export default function MyApplicationsPage() {
    const navigate = useNavigate()

    const [loading, setLoading] = useState(true)
    const [applications, setApplications] = useState([])
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        async function fetchApplicationHistory() {
            try {
                setLoading(true)
                setErrorMessage('')

                const profileResult = await getCurrentUserProfile()

                if (!profileResult?.user) {
                    navigate('/login')
                    return
                }

                const result = await getMyApplications({
                    userId: profileResult.user.id,
                })

                setApplications(result)
            } catch (error) {
                console.error('신청 내역 조회 실패:', error)
                setErrorMessage('신청 내역을 불러오지 못했습니다.')
            } finally {
                setLoading(false)
            }
        }

        fetchApplicationHistory()
    }, [navigate])

    return (
        <div className="my-applications-page">
            <div className="my-applications-page__container">
                <button
                    type="button"
                    className="my-applications-page__back"
                    onClick={() => navigate(-1)}
                    aria-label="뒤로가기"
                >
                    <ArrowLeft size={22} />
                </button>

                <div className="page-header">
                    <h1 className="page-title">신청 내역</h1>
                    <p className="page-subtitle">신청한 순서대로 확인하세요</p>
                </div>

                {errorMessage ? (
                    <div className="mypage-card">
                        <p className="form-error">{errorMessage}</p>
                    </div>
                ) : null}

                {loading ? (
                    <div className="mypage-card">
                        <div className="empty-state">
                            <p className="empty-state__title">신청 내역을 불러오는 중입니다.</p>
                            <p className="empty-state__description">잠시만 기다려주세요.</p>
                        </div>
                    </div>
                ) : (
                    <MyApplicationList
                        applications={applications}
                        onClickEvent={(eventId) => navigate(`/events/${eventId}`)}
                    />
                )}
            </div>
        </div>
    )
}