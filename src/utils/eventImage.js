// ✅ 로컬 기본 이미지 import
import defaultEventImage from '../assets/default-event.png'

// 카드용 기본 이미지
export const DEFAULT_EVENT_IMAGE = defaultEventImage

// 히어로용 (지금은 동일하게 사용)
export const DEFAULT_EVENT_HERO_IMAGE = defaultEventImage

// 카드용
export function getEventImageUrl(imageUrl) {
    if (!imageUrl || !String(imageUrl).trim()) {
        return DEFAULT_EVENT_IMAGE
    }
    return imageUrl
}

// 히어로용
export function getEventHeroImageUrl(imageUrl) {
    if (!imageUrl || !String(imageUrl).trim()) {
        return DEFAULT_EVENT_HERO_IMAGE
    }
    return imageUrl
}