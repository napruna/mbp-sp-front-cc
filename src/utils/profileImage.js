import defaultAvatar from '../assets/default-avatar.png'
import defaultAvatarGirl from '../assets/default-avatar-girl.png'

// 기본 이미지 반환 함수
export function getProfileImageUrl(profile) {
    if (profile?.avatar_url) {
        return profile.avatar_url
    }

    return getDefaultAvatarByGender(profile?.gender)
}

/**
 * 성별에 따라 기본 아바타 반환
 */
export function getDefaultAvatarByGender(gender) {
    if (!gender) return defaultAvatar

    const g = String(gender).toLowerCase()

    if (g === 'f' || g === 'female' || g === '여성') {
        return defaultAvatarGirl
    }

    return defaultAvatar
}