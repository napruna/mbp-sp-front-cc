import { useState } from 'react'
import {
    getSavedLoginEmail,
    signInWithEmail,
    signInWithGoogle,
    signInWithKakao,
} from '../../services/auth/authService'

export function useLogin() {
    const savedEmail = getSavedLoginEmail()

    const [email, setEmail] = useState(savedEmail)
    const [password, setPassword] = useState('')
    const [rememberEmail, setRememberEmail] = useState(!!savedEmail)
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    async function handleEmailLogin() {
        setErrorMessage('')

        try {
            setLoading(true)

            await signInWithEmail({
                email,
                password,
                rememberEmail,
            })

            return { ok: true }
        } catch (error) {
            console.error(error)
            setErrorMessage(error.message || '로그인 중 오류가 발생했습니다.')
            return { ok: false }
        } finally {
            setLoading(false)
        }
    }

    async function handleGoogleLogin() {
        setErrorMessage('')

        try {
            setLoading(true)
            await signInWithGoogle()
            return { ok: true }
        } catch (error) {
            console.error('Google 로그인 실패:', error)
            setErrorMessage(error.message || 'Google 로그인 중 오류가 발생했습니다.')
            return { ok: false }
        } finally {
            setLoading(false)
        }
    }

    async function handleKakaoLogin() {
        setErrorMessage('')

        try {
            setLoading(true)
            await signInWithKakao()
            return { ok: true }
        } catch (error) {
            console.error('Kakao 로그인 실패:', error)
            setErrorMessage(error.message || 'Kakao 로그인 중 오류가 발생했습니다.')
            return { ok: false }
        } finally {
            setLoading(false)
        }
    }

    return {
        email,
        setEmail,
        password,
        setPassword,
        rememberEmail,
        setRememberEmail,
        showPassword,
        setShowPassword,
        loading,
        errorMessage,
        handleEmailLogin,
        handleGoogleLogin,
        handleKakaoLogin,
    }
}