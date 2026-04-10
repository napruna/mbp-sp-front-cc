import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'

export default function AdminRoute({ children }) {
    const [loading, setLoading] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        let mounted = true

        async function checkAdmin() {
            try {
                setLoading(true)

                const {
                    data: { session },
                } = await supabase.auth.getSession()

                const userId = session?.user?.id

                if (!userId) {
                    if (mounted) {
                        setIsAdmin(false)
                        setLoading(false)
                    }
                    return
                }

                const { data, error } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', userId)
                    .single()

                if (error) {
                    console.error('AdminRoute 권한 조회 실패:', error)
                    if (mounted) {
                        setIsAdmin(false)
                        setLoading(false)
                    }
                    return
                }

                if (mounted) {
                    setIsAdmin(data?.role === 'ADMIN')
                    setLoading(false)
                }
            } catch (error) {
                console.error('AdminRoute 오류:', error)
                if (mounted) {
                    setIsAdmin(false)
                    setLoading(false)
                }
            }
        }

        checkAdmin()

        return () => {
            mounted = false
        }
    }, [])

    if (loading) {
        return (
            <div className="page-container">
                <div className="empty-state">관리자 권한을 확인하는 중입니다...</div>
            </div>
        )
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />
    }

    return children
}