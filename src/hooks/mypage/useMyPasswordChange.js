import { useState } from 'react'
import { updateMyPassword } from '../../services/mypage/myPageService'

export default function useMyPasswordChange({
    setMessage,
    setErrorMessage,
}) {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [passwordLoading, setPasswordLoading] = useState(false)

    const resetPasswordForm = () => {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
    }

    const handleChangeCurrentPasswordInput = (e) => {
        setCurrentPassword(e.target.value)
    }

    const handleChangeNewPasswordInput = (e) => {
        setNewPassword(e.target.value)
    }

    const handleChangeConfirmPasswordInput = (e) => {
        setConfirmPassword(e.target.value)
    }

    const handleSubmitPasswordChange = async (e) => {
        e.preventDefault()

        setMessage('')
        setErrorMessage('')

        if (!currentPassword) {
            setErrorMessage('현재 비밀번호를 입력해주세요.')
            return false
        }

        if (!newPassword || newPassword.length < 6) {
            setErrorMessage('새 비밀번호는 6자 이상 입력해주세요.')
            return false
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage('새 비밀번호 확인이 일치하지 않습니다.')
            return false
        }

        if (currentPassword === newPassword) {
            setErrorMessage('현재 비밀번호와 다른 비밀번호를 입력해주세요.')
            return false
        }

        try {
            setPasswordLoading(true)

            await updateMyPassword({
                currentPassword,
                newPassword,
            })

            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
            setMessage('비밀번호가 변경되었습니다.')
            return true
        } catch (error) {
            console.error('비밀번호 변경 실패:', error)
            setErrorMessage(error.message || '비밀번호 변경에 실패했습니다.')
            return false
        } finally {
            setPasswordLoading(false)
        }
    }

    return {
        currentPassword,
        newPassword,
        confirmPassword,
        passwordLoading,
        handleChangeCurrentPasswordInput,
        handleChangeNewPasswordInput,
        handleChangeConfirmPasswordInput,
        handleSubmitPasswordChange,
        resetPasswordForm,
    }
}