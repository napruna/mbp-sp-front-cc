import { useEffect, useState } from 'react'
import { getCommunityReviews } from '../../services/review'

export default function useCommunityPage() {
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [reviews, setReviews] = useState([])
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState('latest')

    useEffect(() => {
        let isMounted = true

        async function fetchReviews() {
            try {
                if (isMounted) {
                    setLoading(true)
                    setErrorMessage('')
                }

                const data = await getCommunityReviews({
                    search,
                    sort,
                })

                if (!isMounted) return

                setReviews(data || [])
            } catch (error) {
                console.error('커뮤니티 후기 조회 실패:', error)

                if (!isMounted) return

                setErrorMessage(
                    error.message || '후기 목록을 불러오지 못했습니다.'
                )
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchReviews()

        return () => {
            isMounted = false
        }
    }, [search, sort])

    return {
        loading,
        errorMessage,
        reviews,
        search,
        setSearch,
        sort,
        setSort,
    }
}