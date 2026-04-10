import defaultPartnerImage from '../assets/default-partner.png'

export const DEFAULT_PARTNER_IMAGE = defaultPartnerImage

export function getPartnerImageUrl(imageUrl) {
    if (!imageUrl || !String(imageUrl).trim()) {
        return DEFAULT_PARTNER_IMAGE
    }

    return imageUrl
}