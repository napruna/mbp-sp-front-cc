import { supabase } from '../../lib/supabaseClient'

export const SIGNUP_INTEREST_OPTIONS = [
    { value: '러닝', emoji: '🏃', badge: '인기 종목' },
    { value: '트레일런', emoji: '🏕️' },
    { value: '사이클', emoji: '🚴' },
    { value: '멀티스포츠', emoji: '🏊' },
    { value: '수상스포츠', emoji: '🌊' },
    { value: 'Pet스포츠', emoji: '🐶' },
]

export const SIGNUP_DISTANCE_OPTIONS = [
    { value: '5km', label: '체험' },
    { value: '10km', label: '단거리' },
    { value: '21km', label: '하프' },
    { value: '42km', label: '풀코스' },
    { value: '50km+', label: '울트라' },
    { value: '100km+', label: '극한' },
]

export const SIGNUP_REGION_OPTIONS = [
    { value: '서울' },
    { value: '경기' },
    { value: '인천' },
    { value: '부산' },
]

export const SIGNUP_EXPERIENCE_OPTIONS = [
    { value: '처음 시작해요', emoji: '🌱', desc: '대회 참가 경험 없음' },
    { value: '가끔 참가해요', emoji: '🏃', desc: '연 1~3회 대회 참가' },
    { value: '자주 참가해요', emoji: '🏅', desc: '연 4회 이상 대회 참가' },
    { value: '전문가예요', emoji: '🏆', desc: '대회 입상 경력 있음' },
]

export function getSignupYears() {
    const currentYear = new Date().getFullYear()
    const years = []

    for (let y = currentYear; y >= 1950; y -= 1) {
        years.push(String(y))
    }

    return years
}

export function getSignupMonths() {
    return Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
}

export function getSignupDays(year, month) {
    if (!year || !month) return []

    const lastDay = new Date(Number(year), Number(month), 0).getDate()
    return Array.from({ length: lastDay }, (_, i) => String(i + 1).padStart(2, '0'))
}

export function buildBirthDate(form) {
    if (!form.birthYear || !form.birthMonth || !form.birthDay) return null
    return `${form.birthYear}-${form.birthMonth}-${form.birthDay}`
}

export function validateSignupStep1(form) {
    if (!form.name.trim()) {
        return '이름을 입력해주세요.'
    }

    if (!form.email.trim()) {
        return '이메일을 입력해주세요.'
    }

    if (!form.password) {
        return '비밀번호를 입력해주세요.'
    }

    if (form.password.length < 8) {
        return '비밀번호는 8자 이상 입력해주세요.'
    }

    const passwordRule = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/

    if (!passwordRule.test(form.password)) {
        return '비밀번호는 영문, 숫자, 특수문자를 포함해야 합니다.'
    }

    if (form.password !== form.passwordConfirm) {
        return '비밀번호 확인이 일치하지 않습니다.'
    }

    if (!form.phoneNumber.trim()) {
        return '연락처를 입력해주세요.'
    }

    if (!form.birthYear || !form.birthMonth || !form.birthDay) {
        return '생년월일을 선택해주세요.'
    }

    if (!form.gender) {
        return '성별을 선택해주세요.'
    }

    if (!form.agreeService) {
        return '서비스 이용약관에 동의해주세요.'
    }

    if (!form.agreePrivacy) {
        return '개인정보 처리방침에 동의해주세요.'
    }

    return ''
}

export function validateSignupStep2(form) {
    if (form.interests.length < 1) {
        return '관심 종목을 최소 1개 선택해주세요.'
    }

    return ''
}

export function validateSignupStep3(form) {
    if (form.distances.length < 1) {
        return '거리를 최소 1개 선택해주세요.'
    }

    return ''
}

export function validateSignupStep4(form) {
    if (!form.activityRegion) {
        return '활동 지역을 선택해주세요.'
    }

    return ''
}

export function validateSignupStep5(form) {
    if (!form.experienceLevel) {
        return '경험 수준을 선택해주세요.'
    }

    return ''
}

function formatBlockedUntil(blockedUntilAt) {
    if (!blockedUntilAt) {
        return '탈퇴 후 1주일 동안은 같은 이메일로 다시 가입할 수 없습니다.'
    }

    const date = new Date(blockedUntilAt)
    const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate()
    ).padStart(2, '0')}`

    return `탈퇴 처리된 이메일입니다. ${formatted} 이후 다시 가입할 수 있습니다.`
}

async function assertEmailNotBlocked(normalizedEmail) {
    const { data, error } = await supabase.rpc('check_withdraw_email_blocked', {
        p_email: normalizedEmail,
    })

    if (error) {
        throw error
    }

    if (data?.blocked) {
        throw new Error(formatBlockedUntil(data?.blocked_until_at))
    }
}

export async function submitSignup(form) {
    const normalizedEmail = form.email.trim().toLowerCase()
    const birthDate = buildBirthDate(form)

    await assertEmailNotBlocked(normalizedEmail)

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: form.password,
        options: {
            data: {
                name: form.name.trim(),
                nickname: form.name.trim(),
                phone_number: form.phoneNumber.trim(),
                birth_date: birthDate,
                gender: form.gender,
                activity_region: form.activityRegion,
                experience_level: form.experienceLevel,
                interests: form.interests,
                distances: form.distances,
            },
        },
    })

    if (signUpError) throw signUpError

    const userId = signUpData.user?.id

    if (!userId) {
        throw new Error('회원가입은 되었지만 사용자 정보를 찾을 수 없습니다.')
    }

    return {
        success: true,
        userId,
    }
}

export async function checkSignupEmailDuplicate(email) {
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
        throw new Error('이메일을 입력해주세요.')
    }

    const emailRule = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRule.test(normalizedEmail)) {
        throw new Error('올바른 이메일 형식을 입력해주세요.')
    }

    await assertEmailNotBlocked(normalizedEmail)

    const { data, error } = await supabase.rpc('check_email_exists', {
        p_email: normalizedEmail,
    })

    if (error) {
        throw error
    }

    return {
        isDuplicate: !!data,
    }
}