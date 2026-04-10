import { supabase } from '../../lib/supabaseClient'
import { ensureProfile, getProfileById, touchLastLogin } from '../profileService'

const WITHDRAW_PENDING = 'WITHDRAW_PENDING'

export function getSavedLoginEmail() {
    return localStorage.getItem('savedEmail') || ''
}

export function saveLoginEmail(email, rememberEmail) {
    if (rememberEmail) {
        localStorage.setItem('savedEmail', email)
    } else {
        localStorage.removeItem('savedEmail')
    }
}

async function signOutSilently() {
    try {
        await supabase.auth.signOut()
    } catch (error) {
        console.error('자동 로그아웃 실패:', error)
    }
}

function getWithdrawBlockedMessage(blockedUntilAt) {
    if (!blockedUntilAt) {
        return '최근 탈퇴한 계정입니다. 탈퇴 1주일 후 다시 가입할 수 있습니다.'
    }

    const date = new Date(blockedUntilAt)
    const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate()
    ).padStart(2, '0')}`

    return `최근 탈퇴한 계정입니다. ${formatted} 이후 다시 가입할 수 있습니다.`
}

async function assertActiveAccount(user) {
    if (!user?.id) {
        throw new Error('사용자 정보를 확인할 수 없습니다.')
    }

    await ensureProfile(user)

    const profile = await getProfileById(user.id)

    if (!profile) {
        throw new Error('회원 정보를 찾을 수 없습니다.')
    }

    if (profile.account_status === WITHDRAW_PENDING) {
        await signOutSilently()

        const { data: blockedData, error: blockedError } = await supabase.rpc(
            'check_withdraw_email_blocked',
            {
                p_email: profile.email,
            }
        )

        if (blockedError) {
            throw new Error('최근 탈퇴한 계정입니다. 탈퇴 1주일 후 다시 가입할 수 있습니다.')
        }

        throw new Error(getWithdrawBlockedMessage(blockedData?.blocked_until_at))
    }

    return profile
}

export async function signInWithEmail({
    email,
    password,
    rememberEmail,
}) {
    if (!email?.trim() || !password) {
        throw new Error('이메일과 비밀번호를 모두 입력해주세요.')
    }

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
    })

    if (error) {
        if (error.message === 'Email not confirmed') {
            throw new Error('이메일로 인증 메일을 보냈습니다. 인증 후 로그인해주세요.')
        }

        throw error
    }

    const user = data?.user

    if (!user) {
        throw new Error('로그인 후 사용자 정보를 찾을 수 없습니다.')
    }

    const profile = await assertActiveAccount(user)
    await touchLastLogin(user.id)
    saveLoginEmail(email.trim(), rememberEmail)

    return {
        success: true,
        user,
        role: profile?.role || 'USER',
    }
}

export function getGoogleRedirectTo() {
    return `${window.location.origin}/auth/callback`
}

export async function signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: getGoogleRedirectTo(),
        },
    })

    if (error) {
        throw error
    }

    return data
}

export async function signInWithKakao() {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'kakao',
        options: {
            redirectTo: getGoogleRedirectTo(),
        },
    })

    if (error) {
        throw error
    }

    return data
}

export async function completeSocialLogin() {
    const { data, error } = await supabase.auth.getSession()

    if (error) {
        throw error
    }

    const user = data?.session?.user

    if (!user) {
        return null
    }

    const profile = await assertActiveAccount(user)
    await touchLastLogin(user.id)

    return {
        user,
        role: profile?.role || 'USER',
    }
}

export async function getInitializedAuthState() {
    const {
        data: { session },
        error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError) {
        throw sessionError
    }

    const currentUser = session?.user ?? null

    if (!currentUser) {
        return {
            user: null,
            role: 'user',
        }
    }

    const profile = await assertActiveAccount(currentUser)

    return {
        user: currentUser,
        role: profile?.role || 'user',
    }
}

export async function signOutUser() {
    const { error } = await supabase.auth.signOut()

    if (error) {
        throw error
    }
}

export function subscribeAuthStateChange(callback) {
    const { data } = supabase.auth.onAuthStateChange(() => {
        callback()
    })

    return data?.subscription
}