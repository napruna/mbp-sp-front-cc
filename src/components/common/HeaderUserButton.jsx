import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import '../../styles/components/common/HeaderUserButton.css'

export default function HeaderUserButton() {
    const navigate = useNavigate()
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let mounted = true

        async function loadSession() {
            try {
                const { data, error } = await supabase.auth.getSession()

                if (error) {
                    console.error('세션 조회 실패:', error)
                }

                if (mounted) {
                    setSession(data?.session ?? null)
                }
            } catch (err) {
                console.error('세션 조회 중 오류:', err)

                if (mounted) {
                    setSession(null)
                }
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        loadSession()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            setSession(nextSession ?? null)
            setLoading(false)
        })

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    function handleClick() {
        if (loading) return

        if (session) {
            navigate('/mypage')
            return
        }

        navigate('/login')
    }

    const ariaLabel = loading
        ? '사용자 정보 확인 중'
        : session
            ? '마이페이지로 이동'
            : '로그인으로 이동'

    return (
        <button
            type="button"
            className="header-user-button"
            onClick={handleClick}
            aria-label={ariaLabel}
            title={loading ? '로딩 중' : session ? '마이페이지' : '로그인'}
            disabled={loading}
        >
            <UserRound size={24} />
        </button>
    )
}