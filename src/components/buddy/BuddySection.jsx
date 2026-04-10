import BuddyCard from './BuddyCard'

export default function BuddySection({ title, description, items = [] }) {
    const safeItems = Array.isArray(items) ? items : []

    return (
        <section className="buddy-section">
            <div className="buddy-section__header">
                <h2 className="buddy-section__title">{title || '추천 버디'}</h2>
                {description ? (
                    <p className="buddy-section__desc">{description}</p>
                ) : null}
            </div>

            {safeItems.length === 0 ? (
                <div className="buddy-section__empty">아직 추천할 사용자가 없습니다.</div>
            ) : (
                <div className="buddy-section__list">
                    {safeItems.map((item, index) => (
                        <BuddyCard
                            key={item?.id || `${title || 'buddy'}-${index}`}
                            profile={item}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}