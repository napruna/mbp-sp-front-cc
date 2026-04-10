import { getProfileImageUrl } from '../../utils/profileImage'

function formatMeta(profile = {}) {
    const parts = [
        profile.activity_region || '지역 미정',
        profile.experience_level || '수준 미정',
    ]

    return parts.join(' · ')
}

export default function BuddyCard({ profile }) {
    const safeProfile = profile || {}
    const name = safeProfile.name || '이름 미정'
    const imageSrc = getProfileImageUrl(safeProfile.avatar_url)

    return (
        <div className="buddy-card">
            <img
                src={imageSrc}
                alt={`${name} 프로필 이미지`}
                className="buddy-card__image"
                loading="lazy"
                onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = getProfileImageUrl('')
                }}
            />

            <div className="buddy-card__body">
                <div className="buddy-card__name" title={name}>
                    {name}
                </div>
                <div className="buddy-card__meta">{formatMeta(safeProfile)}</div>
            </div>
        </div>
    )
}