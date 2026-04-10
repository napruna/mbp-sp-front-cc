import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'

export default function ProtectedRoute({ children }) {
    const [loading, setLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    useEffect(() => {
        let mounted = true

        async function checkAuth() {
            try {
                setLoading(true)

                const {
                    data: { session },
                } = await supabase.auth.getSession()

                if (mounted) {
                    setIsAuthenticated(!!session?.user)
                    setLoading(false)
                }
            } catch (error) {
                console.error('로그인 상태 확인 오류:', error)
                if (mounted) {
                    setIsAuthenticated(false)
                    setLoading(false)
                }
            }
        }

        checkAuth()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (mounted) {
                setIsAuthenticated(!!session?.user)
            }
        })

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    if (loading) {
        return (
            <div className="page-container">
                <div className="empty-state">로그인 상태를 확인하는 중입니다...</div>
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return children
}