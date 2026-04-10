import { useMemo, useState } from 'react'
import {
    getSignupDays,
    validateSignupStep1,
    validateSignupStep2,
    validateSignupStep3,
    validateSignupStep4,
    validateSignupStep5,
    submitSignup,
    checkSignupEmailDuplicate,
} from '../../services/auth/signupService'

export function useSignup() {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)
    const [emailCheckMessage, setEmailCheckMessage] = useState('')
    const [emailCheckPassed, setEmailCheckPassed] = useState(false)

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        passwordConfirm: '',
        phoneNumber: '',
        birthYear: '',
        birthMonth: '',
        birthDay: '',
        gender: '',
        agreeService: false,
        agreePrivacy: false,
        agreeMarketing: false,
        interests: [],
        distances: [],
        activityRegion: '',
        experienceLevel: '',
    })

    const days = useMemo(
        () => getSignupDays(form.birthYear, form.birthMonth),
        [form.birthYear, form.birthMonth]
    )

    function updateForm(key, value) {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }))
    }

    function toggleArrayValue(key, value) {
        setForm((prev) => {
            const exists = prev[key].includes(value)

            return {
                ...prev,
                [key]: exists
                    ? prev[key].filter((item) => item !== value)
                    : [...prev[key], value],
            }
        })
    }

    async function handleEmailDuplicateCheck() {
        setErrorMessage('')
        setEmailCheckMessage('')
        setEmailCheckPassed(false)

        try {
            setLoading(true)

            const result = await checkSignupEmailDuplicate(form.email)

            if (result.isDuplicate) {
                setEmailCheckMessage(
                    '이미 사용 중인 이메일입니다. 다른 이메일을 입력해주세요.'
                )
                return
            }

            setEmailCheckPassed(true)
            setEmailCheckMessage('사용 가능한 이메일입니다.')
        } catch (error) {
            console.error(error)
            setEmailCheckMessage(error.message || '이메일 중복확인 중 오류가 발생했습니다.')
        } finally {
            setLoading(false)
        }
    }

    function handleStep1Next() {
        setErrorMessage('')

        const error = validateSignupStep1(form)
        if (error) {
            setErrorMessage(error)
            return
        }

        if (!emailCheckPassed) {
            setErrorMessage('이메일 중복확인을 진행해주세요.')
            return
        }

        setStep(2)
    }

    function handleStep2Next() {
        setErrorMessage('')

        const error = validateSignupStep2(form)
        if (error) {
            setErrorMessage(error)
            return
        }

        setStep(3)
    }

    function handleStep3Next() {
        setErrorMessage('')

        const error = validateSignupStep3(form)
        if (error) {
            setErrorMessage(error)
            return
        }

        setStep(4)
    }

    function handleStep4Next() {
        setErrorMessage('')

        const error = validateSignupStep4(form)
        if (error) {
            setErrorMessage(error)
            return
        }

        setStep(5)
    }

    async function handleFinalSubmit() {
        setErrorMessage('')

        const stepError = validateSignupStep5(form)
        if (stepError) {
            setErrorMessage(stepError)
            return { ok: false }
        }

        try {
            setLoading(true)

            await submitSignup(form)
            setStep(6)

            return { ok: true }
        } catch (error) {
            console.error(error)
            setErrorMessage(error.message || '회원가입 중 오류가 발생했습니다.')
            return { ok: false }
        } finally {
            setLoading(false)
        }
    }

    return {
        step,
        setStep,
        loading,
        errorMessage,
        setErrorMessage,
        showPassword,
        setShowPassword,
        showPasswordConfirm,
        setShowPasswordConfirm,
        emailCheckMessage,
        emailCheckPassed,
        form,
        days,
        updateForm,
        toggleArrayValue,
        handleEmailDuplicateCheck,
        handleStep1Next,
        handleStep2Next,
        handleStep3Next,
        handleStep4Next,
        handleFinalSubmit,
    }
}