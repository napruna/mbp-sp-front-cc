import { supabase } from '../../lib/supabaseClient'
import { IMAGE_UPLOAD_CONFIG } from '../../config/uploadFileConfig'
import { uploadResizedImage } from '../common/storageService'

export async function getCurrentUserProfile() {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) return null

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

    if (profileError) throw profileError

    return {
        user,
        profile,
    }
}

export async function getMyApplications({
    userId,
    limit,
}) {
    if (!userId) {
        throw new Error('사용자 정보가 없습니다.')
    }

    let query = supabase
        .from('applications')
        .select(`
            *,
            events:event_id (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (typeof limit === 'number') {
        query = query.range(0, limit - 1)
    }

    const { data, error } = await query

    if (error) throw error

    return data || []
}

export async function updateMyPassword({
    currentPassword,
    newPassword,
}) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('로그인이 필요합니다.')
    if (!user.email) throw new Error('이메일 정보를 확인할 수 없습니다.')

    const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
    })

    if (signInError) {
        throw new Error('현재 비밀번호가 올바르지 않습니다.')
    }

    const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
    })

    if (updateError) throw updateError
}

export async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
}

export function validateAvatarImage(file) {
    if (!file) {
        return {
            isValid: true,
            message: '',
        }
    }

    if (!file.type.startsWith('image/')) {
        return {
            isValid: false,
            message: '이미지 파일만 업로드할 수 있습니다.',
        }
    }

    const maxFileSizeMB = IMAGE_UPLOAD_CONFIG.avatar.maxFileSizeMB

    if (file.size > maxFileSizeMB * 1024 * 1024) {
        return {
            isValid: false,
            message: `이미지는 ${maxFileSizeMB}MB 이하 파일만 선택해주세요.`,
        }
    }

    return {
        isValid: true,
        message: '',
    }
}

export async function updateMyAvatar(file, oldAvatarUrl = '') {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('로그인이 필요합니다.')

    const avatarUrl = await uploadResizedImage({
        bucketName: 'avatars',
        file,
        folder: user.id,
        oldFileUrlOrPath: oldAvatarUrl,
        resizeConfig: IMAGE_UPLOAD_CONFIG.avatar,
        fileNamePrefix: 'avatar',
    })

    const { error: updateError } = await supabase
        .from('profiles')
        .update({
            avatar_url: avatarUrl,
            updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

    if (updateError) throw updateError

    return avatarUrl
}

export async function updateMyNickname(nickname) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('로그인이 필요합니다.')

    const trimmedNickname = (nickname || '').trim()

    if (!trimmedNickname) {
        throw new Error('닉네임을 입력해주세요.')
    }

    if (trimmedNickname.length < 2 || trimmedNickname.length > 12) {
        throw new Error('닉네임은 2자 이상 12자 이하로 입력해주세요.')
    }

    const { error } = await supabase
        .from('profiles')
        .update({
            nickname: trimmedNickname,
            updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

    if (error) throw error

    return trimmedNickname
}

export async function refreshMyProfileData() {
    const profileResult = await getCurrentUserProfile()

    if (!profileResult?.user) {
        return {
            requiresLogin: true,
            profileData: null,
        }
    }

    return {
        requiresLogin: false,
        profileData: profileResult,
    }
}

export async function getMyPageData() {
    const profileResult = await getCurrentUserProfile()

    if (!profileResult?.user) {
        return {
            requiresLogin: true,
            profileData: null,
            applications: [],
        }
    }

    const applications = await getMyApplications({
        userId: profileResult.user.id,
        limit: 5,
    })

    return {
        requiresLogin: false,
        profileData: profileResult,
        applications: Array.isArray(applications) ? applications : [],
    }
}