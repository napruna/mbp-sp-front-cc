const tabOptions = [
    { key: 'info', label: '대회정보' },
    { key: 'course', label: '코스' },
    { key: 'participants', label: '참가자' },
    { key: 'reviews', label: '후기' },
]

export default function EventDetailTabs({ activeTab, onChangeTab }) {
    return (
        <div className="event-detail-tabs">
            {tabOptions.map((tab) => (
                <button
                    key={tab.key}
                    type="button"
                    className={`event-detail-tab ${activeTab === tab.key ? 'active' : ''}`}
                    onClick={() => onChangeTab(tab.key)}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    )
}