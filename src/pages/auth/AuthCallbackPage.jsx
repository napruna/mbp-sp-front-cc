import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { completeSocialLogin } from '../../services/auth/authService'

export default function AuthCallbackPage() {
    const navigate = useNavigate()

    useEffect(() => {
        const run = async () => {
            try {
                const result = await completeSocialLogin()

                if (!result?.user) {
                    navigate('/login', { replace: true })
                    return
                }

                navigate('/', { replace: true })
            } catch (error) {
                console.error('OAuth 콜백 처리 실패:', error)
                alert(error.message || '로그인 처리 중 오류가 발생했습니다.')
                navigate('/login', { replace: true })
            }
        }

        run()
    }, [navigate])

    return <div style={{ padding: '24px' }}>로그인 처리 중입니다...</div>
}