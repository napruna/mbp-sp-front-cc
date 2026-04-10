import { supabase } from '../lib/supabaseClient'

export async function getProfileById(userId) {
    if (!userId) return null

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

    if (error) {
        throw error
    }

    return data
}

export async function touchLastLogin(userId) {
    if (!userId) return

    const { error } = await supabase
        .from('profiles')
        .update({
            last_login_at: new Date().toISOString(),
        })
        .eq('id', userId)

    if (error) {
        throw error
    }
}

function getSocialProfileValues(user) {
    const email = user.email || ''

    const fullName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.user_metadata?.nickname ||
        user.user_metadata?.preferred_username ||
        user.user_metadata?.user_name ||
        email.split('@')[0] ||
        '사용자'

    const rawAvatarUrl =
        user.user_metadata?.avatar_url ||
        user.user_metadata?.picture ||
        user.user_metadata?.profile_image ||
        null

    const avatarUrl = rawAvatarUrl
        ? rawAvatarUrl.replace('http://', 'https://')
        : null

    return {
        email,
        fullName,
        avatarUrl,
    }
}

export async function ensureProfile(user) {
    if (!user?.id) return null

    const existingProfile = await getProfileById(user.id)
    const { email, fullName, avatarUrl } = getSocialProfileValues(user)

    if (existingProfile) {
        const updatePayload = {}

        if (!existingProfile.email && email) {
            updatePayload.email = email
        }

        if ((!existingProfile.name || existingProfile.name === '사용자') && fullName) {
            updatePayload.name = fullName
        }

        if (!existingProfile.avatar_url && avatarUrl) {
            updatePayload.avatar_url = avatarUrl
        }

        if (Object.keys(updatePayload).length > 0) {
            const { data, error } = await supabase
                .from('profiles')
                .update(updatePayload)
                .eq('id', user.id)
                .select()
                .single()

            if (error) {
                throw error
            }

            return data
        }

        return existingProfile
    }

    const { data, error } = await supabase
        .from('profiles')
        .insert({
            id: user.id,
            email,
            name: fullName,
            avatar_url: avatarUrl,
            role: 'USER',
            account_status: 'ACTIVE',
        })
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}