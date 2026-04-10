import { useEffect, useState } from 'react'
import { updateMyNickname } from '../../services/mypage/myPageService'

export default function useMyNicknameEdit({
    profile,
    setProfileData,
    setMessage,
    setErrorMessage,
}) {
    const [nicknameEditMode, setNicknameEditMode] = useState(false)
    const [nicknameInput, setNicknameInput] = useState('')
    const [nicknameSaving, setNicknameSaving] = useState(false)

    useEffect(() => {
        if (!nicknameEditMode) {
            setNicknameInput(profile?.nickname || '')
        }
    }, [profile, nicknameEditMode])

    const handleStartNicknameEdit = () => {
        setMessage('')
        setErrorMessage('')
        setNicknameInput(profile?.nickname || '')
        setNicknameEditMode(true)
    }

    const handleCancelNicknameEdit = () => {
        setNicknameInput(profile?.nickname || '')
        setNicknameEditMode(false)
    }

    const handleChangeNicknameInput = (e) => {
        setNicknameInput(e.target.value)
    }

    const handleSaveNickname = async () => {
        try {
            setMessage('')
            setErrorMessage('')
            setNicknameSaving(true)

            const savedNickname = await updateMyNickname(nicknameInput)

            setProfileData((prev) => ({
                ...prev,
                profile: {
                    ...prev?.profile,
                    nickname: savedNickname,
                },
            }))

            setNicknameInput(savedNickname)
            setNicknameEditMode(false)
            setMessage('닉네임이 변경되었습니다.')
        } catch (error) {
            console.error('닉네임 변경 실패:', error)
            setErrorMessage(error.message || '닉네임 변경에 실패했습니다.')
        } finally {
            setNicknameSaving(false)
        }
    }

    return {
        nicknameEditMode,
        nicknameInput,
        nicknameSaving,
        handleStartNicknameEdit,
        handleCancelNicknameEdit,
        handleChangeNicknameInput,
        handleSaveNickname,
    }
}