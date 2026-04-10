import { ChevronRight } from 'lucide-react'

export default function EventDetailParticipantsTab({
    event,
    participationRate,
    participantStats,
}) {
    return (
        <div className="event-detail-section-stack">
            <button type="button" className="event-friends-card">
                <div className="event-friends-avatars">
                    <span className="friend-avatar">🙂</span>
                    <span className="friend-avatar">😄</span>
                    <span className="friend-avatar">😎</span>
                </div>
                <span className="event-friends-text">친구 3명이 참가해요!</span>
                <ChevronRight size={18} />
            </button>

            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">신청 현황</h2>
                </div>

                <div className="event-progress-box">
                    <div className="event-progress-row">
                        <strong>{participationRate}%</strong>
                        <span>
                            ({Number(event.capacity_current || 0).toLocaleString()}/
                            {Number(event.capacity_total || 0).toLocaleString()}명)
                        </span>
                    </div>

                    <div className="event-progress-bar">
                        <div
                            className="event-progress-bar__fill"
                            style={{ width: `${participationRate}%` }}
                        />
                    </div>
                </div>
            </section>

            <section className="event-detail-section">
                <div className="participant-analysis-grid">
                    <div className="participant-analysis-card">
                        <div className="section-header event-detail-section-header event-detail-section-header--small">
                            <h3 className="section-header__title">연령대</h3>
                        </div>

                        <div className="participant-donut-wrap">
                            <div className="participant-donut">
                                <div className="participant-donut-inner">
                                    <strong>{participantStats.total}</strong>
                                    <span>참가자</span>
                                </div>
                            </div>

                            <div className="participant-age-legend">
                                {participantStats.ageGroups.map((item) => (
                                    <div key={item.label} className="participant-age-legend-item">
                                        <span className={`legend-dot ${item.colorClass}`} />
                                        <span>{item.label}</span>
                                        <strong>{item.percent}%</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="participant-analysis-card">
                        <div className="section-header event-detail-section-header event-detail-section-header--small">
                            <h3 className="section-header__title">성별 비율</h3>
                        </div>

                        <div className="participant-gender-row">
                            <div className="participant-gender-label-row">
                                <span>남성</span>
                                <strong>{participantStats.maleRate}%</strong>
                            </div>
                            <div className="participant-gender-bar">
                                <div
                                    className="participant-gender-bar__fill male"
                                    style={{ width: `${participantStats.maleRate}%` }}
                                />
                            </div>
                        </div>

                        <div className="participant-gender-row">
                            <div className="participant-gender-label-row">
                                <span>여성</span>
                                <strong>{participantStats.femaleRate}%</strong>
                            </div>
                            <div className="participant-gender-bar">
                                <div
                                    className="participant-gender-bar__fill female"
                                    style={{ width: `${participantStats.femaleRate}%` }}
                                />
                            </div>
                        </div>

                        <div className="participant-note">
                            현재 참가자 탭의 연령/성별 통계는 UI 예시용 임시 데이터입니다.
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}