import { useState } from 'react'
import {
    updateMyAvatar,
    validateAvatarImage,
} from '../../services/mypage/myPageService'

export default function useMyAvatarUpload({
    profile,
    setProfileData,
    setMessage,
    setErrorMessage,
}) {
    const [avatarUploading, setAvatarUploading] = useState(false)

    const handleAvatarUpload = async (file, fileInputRef) => {
        if (!file) return

        setMessage('')
        setErrorMessage('')

        try {
            setAvatarUploading(true)

            const validation = validateAvatarImage(file)

            if (!validation.isValid) {
                setErrorMessage(validation.message)
                return
            }

            const oldAvatarUrl = profile?.avatar_url || ''
            const avatarUrl = await updateMyAvatar(file, oldAvatarUrl)

            setProfileData((prev) => ({
                ...prev,
                profile: {
                    ...prev?.profile,
                    avatar_url: avatarUrl,
                },
            }))

            setMessage('프로필 이미지가 변경되었습니다.')
        } catch (error) {
            console.error('프로필 이미지 업로드 실패:', error)
            setErrorMessage(error.message || '프로필 이미지 업로드에 실패했습니다.')
        } finally {
            setAvatarUploading(false)

            if (fileInputRef?.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    return {
        avatarUploading,
        handleAvatarUpload,
    }
}