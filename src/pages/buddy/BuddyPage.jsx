import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BuddySection from '../../components/buddy/BuddySection'
import { getBuddyRecommendations } from '../../services/buddy/buddyService'
import '../../styles/pages/buddy/BuddyPage.css'

const INITIAL_DATA = {
    me: null,
    interests: [],
    distances: [],
    sameInterestBuddies: [],
    sameRegionBuddies: [],
    sameLevelBuddies: [],
    sameDistanceBuddies: [],
}

export default function BuddyPage() {
    const navigate = useNavigate()

    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [data, setData] = useState(INITIAL_DATA)

    useEffect(() => {
        let mounted = true

        async function fetchBuddyData() {
            try {
                setLoading(true)
                setErrorMessage('')

                const result = await getBuddyRecommendations()

                if (!mounted) return

                if (result?.requiresLogin) {
                    navigate('/login')
                    return
                }

                setData(result || INITIAL_DATA)
            } catch (error) {
                console.error('버디 추천 조회 실패:', error)

                if (!mounted) return

                setData(INITIAL_DATA)
                setErrorMessage('버디 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.')
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        fetchBuddyData()

        return () => {
            mounted = false
        }
    }, [navigate])

    if (loading) {
        return (
            <div className="buddy-page">
                <div className="buddy-page__container">
                    <div className="buddy-page__status">불러오는 중...</div>
                </div>
            </div>
        )
    }

    if (errorMessage) {
        return (
            <div className="buddy-page">
                <div className="buddy-page__container">
                    <div className="buddy-page__status buddy-page__status--error">
                        {errorMessage}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="buddy-page">
            <div className="buddy-page__container">
                <div className="buddy-page__hero">
                    <h1 className="buddy-page__title">나와 비슷한 사람들</h1>
                    <p className="buddy-page__desc">
                        관심 종목, 활동 지역, 경험 수준, 선호 거리가 비슷한 사람들을 모아봤어요.
                    </p>

                    <div className="buddy-page__summary">
                        <div className="buddy-page__summary-item">
                            <span className="buddy-page__summary-label">내 활동 지역</span>
                            <span className="buddy-page__summary-value">
                                {data.me?.activity_region || '미설정'}
                            </span>
                        </div>

                        <div className="buddy-page__summary-item">
                            <span className="buddy-page__summary-label">내 경험 수준</span>
                            <span className="buddy-page__summary-value">
                                {data.me?.experience_level || '미설정'}
                            </span>
                        </div>

                        <div className="buddy-page__summary-item">
                            <span className="buddy-page__summary-label">관심 종목</span>
                            <span className="buddy-page__summary-value">
                                {data.interests.length > 0 ? data.interests.join(', ') : '미설정'}
                            </span>
                        </div>

                        <div className="buddy-page__summary-item">
                            <span className="buddy-page__summary-label">선호 거리</span>
                            <span className="buddy-page__summary-value">
                                {data.distances.length > 0 ? data.distances.join(', ') : '미설정'}
                            </span>
                        </div>
                    </div>
                </div>

                <BuddySection
                    title="같은 관심 종목"
                    description="관심 종목이 하나 이상 겹치는 사람들"
                    items={data.sameInterestBuddies}
                />

                <BuddySection
                    title="같은 활동 지역"
                    description="같은 지역에서 활동하는 사람들"
                    items={data.sameRegionBuddies}
                />

                <BuddySection
                    title="비슷한 경험 수준"
                    description="경험 수준이 비슷한 사람들"
                    items={data.sameLevelBuddies}
                />

                <BuddySection
                    title="같은 선호 거리"
                    description="선호 거리가 비슷한 사람들"
                    items={data.sameDistanceBuddies}
                />
            </div>
        </div>
    )
}