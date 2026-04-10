import { supabase } from '../../lib/supabaseClient'

const EMPTY_BUDDY_RESULT = {
    requiresLogin: false,
    me: null,
    interests: [],
    distances: [],
    sameInterestBuddies: [],
    sameRegionBuddies: [],
    sameLevelBuddies: [],
    sameDistanceBuddies: [],
}

function normalizeArray(value) {
    return Array.isArray(value) ? value : []
}

function uniqueProfilesFromRelationRows(rows) {
    const uniqueMap = new Map()

    for (const item of rows || []) {
        const profile = item?.profiles

        if (!profile) continue
        if (profile.account_status !== 'ACTIVE') continue

        if (!uniqueMap.has(profile.id)) {
            uniqueMap.set(profile.id, {
                id: profile.id,
                name: profile.name,
                avatar_url: profile.avatar_url,
                activity_region: profile.activity_region,
                experience_level: profile.experience_level,
            })
        }
    }

    return Array.from(uniqueMap.values()).slice(0, 12)
}

async function getCurrentUserProfile() {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) return null

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select(`
            id,
            name,
            avatar_url,
            activity_region,
            experience_level,
            account_status
        `)
        .eq('id', user.id)
        .maybeSingle()

    if (profileError) throw profileError
    if (!profile) return null

    return profile
}

async function getCurrentUserInterests(userId) {
    if (!userId) return []

    const { data, error } = await supabase
        .from('user_interests')
        .select('interest')
        .eq('user_id', userId)

    if (error) throw error

    return normalizeArray(data)
        .map((item) => item?.interest)
        .filter(Boolean)
}

async function getCurrentUserDistances(userId) {
    if (!userId) return []

    const { data, error } = await supabase
        .from('user_distances')
        .select('distance')
        .eq('user_id', userId)

    if (error) throw error

    return normalizeArray(data)
        .map((item) => item?.distance)
        .filter(Boolean)
}

async function getBuddiesByRegion(region, currentUserId) {
    if (!region || !currentUserId) return []

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            id,
            name,
            avatar_url,
            activity_region,
            experience_level
        `)
        .eq('activity_region', region)
        .eq('account_status', 'ACTIVE')
        .neq('id', currentUserId)
        .limit(12)

    if (error) throw error

    return normalizeArray(data)
}

async function getBuddiesByExperienceLevel(level, currentUserId) {
    if (!level || !currentUserId) return []

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            id,
            name,
            avatar_url,
            activity_region,
            experience_level
        `)
        .eq('experience_level', level)
        .eq('account_status', 'ACTIVE')
        .neq('id', currentUserId)
        .limit(12)

    if (error) throw error

    return normalizeArray(data)
}

async function getBuddiesByInterests(interests, currentUserId) {
    if (!Array.isArray(interests) || interests.length === 0 || !currentUserId) {
        return []
    }

    const { data, error } = await supabase
        .from('user_interests')
        .select(`
            user_id,
            interest,
            profiles!inner (
                id,
                name,
                avatar_url,
                activity_region,
                experience_level,
                account_status
            )
        `)
        .in('interest', interests)
        .neq('user_id', currentUserId)

    if (error) throw error

    return uniqueProfilesFromRelationRows(data)
}

async function getBuddiesByDistances(distances, currentUserId) {
    if (!Array.isArray(distances) || distances.length === 0 || !currentUserId) {
        return []
    }

    const { data, error } = await supabase
        .from('user_distances')
        .select(`
            user_id,
            distance,
            profiles!inner (
                id,
                name,
                avatar_url,
                activity_region,
                experience_level,
                account_status
            )
        `)
        .in('distance', distances)
        .neq('user_id', currentUserId)

    if (error) throw error

    return uniqueProfilesFromRelationRows(data)
}

export async function getBuddyRecommendations() {
    const me = await getCurrentUserProfile()

    if (!me) {
        return {
            ...EMPTY_BUDDY_RESULT,
            requiresLogin: true,
        }
    }

    const [interests, distances] = await Promise.all([
        getCurrentUserInterests(me.id),
        getCurrentUserDistances(me.id),
    ])

    const [
        sameInterestBuddies,
        sameRegionBuddies,
        sameLevelBuddies,
        sameDistanceBuddies,
    ] = await Promise.all([
        getBuddiesByInterests(interests, me.id),
        getBuddiesByRegion(me.activity_region, me.id),
        getBuddiesByExperienceLevel(me.experience_level, me.id),
        getBuddiesByDistances(distances, me.id),
    ])

    return {
        requiresLogin: false,
        me,
        interests,
        distances,
        sameInterestBuddies,
        sameRegionBuddies,
        sameLevelBuddies,
        sameDistanceBuddies,
    }
}