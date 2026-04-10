import { useCallback, useEffect, useState } from 'react'
import { getMyPageData } from '../../services/mypage/myPageService'

export default function useMyPageData({
    navigate,
    setMessage,
}) {
    const [loading, setLoading] = useState(true)
    const [profileData, setProfileData] = useState(null)
    const [applications, setApplications] = useState([])
    const [errorMessage, setErrorMessage] = useState('')

    const fetchMyPageData = useCallback(async () => {
        try {
            setLoading(true)
            setErrorMessage('')
            setMessage('')

            const result = await getMyPageData()

            if (result?.requiresLogin) {
                navigate('/login')
                return
            }

            setProfileData(result.profileData)
            setApplications(result.applications || [])
        } catch (error) {
            console.error('마이페이지 조회 실패:', error)
            setErrorMessage('마이페이지 정보를 불러오지 못했습니다.')
        } finally {
            setLoading(false)
        }
    }, [navigate, setMessage])

    useEffect(() => {
        fetchMyPageData()
    }, [fetchMyPageData])

    return {
        loading,
        profileData,
        applications,
        errorMessage,
        setProfileData,
        setErrorMessage,
        refetchMyPageData: fetchMyPageData,
    }
}