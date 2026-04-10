import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
    getInitializedAuthState,
    signOutUser,
    subscribeAuthStateChange,
} from '../services/auth/authService'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [role, setRole] = useState('user')
    const [loading, setLoading] = useState(true)

    const isMountedRef = useRef(false)
    const isInitializingRef = useRef(false)
    const isSigningOutRef = useRef(false)
    const initializeRequestIdRef = useRef(0)

    useEffect(() => {
        isMountedRef.current = true

        initializeAuth()

        const subscription = subscribeAuthStateChange((event) => {
            if (isSigningOutRef.current && event === 'SIGNED_OUT') {
                setUser(null)
                setRole('user')
                setLoading(false)
                isSigningOutRef.current = false
                return
            }

            initializeAuth()
        })

        return () => {
            isMountedRef.current = false
            subscription?.unsubscribe?.()
        }
    }, [])

    async function initializeAuth() {
        if (isInitializingRef.current) {
            return
        }

        const requestId = ++initializeRequestIdRef.current
        isInitializingRef.current = true

        try {
            if (isMountedRef.current) {
                setLoading(true)
            }

            const authState = await getInitializedAuthState()

            if (!isMountedRef.current) {
                return
            }

            if (requestId !== initializeRequestIdRef.current) {
                return
            }

            setUser(authState?.user ?? null)
            setRole(authState?.role || 'user')
        } catch (error) {
            console.error('인증 초기화 오류:', error)

            if (!isMountedRef.current) {
                return
            }

            setUser(null)
            setRole('user')
        } finally {
            if (requestId === initializeRequestIdRef.current) {
                isInitializingRef.current = false

                if (isMountedRef.current) {
                    setLoading(false)
                }
            }
        }
    }

    async function signOut() {
        try {
            isSigningOutRef.current = true
            await signOutUser()
        } catch (error) {
            isSigningOutRef.current = false
            console.error('로그아웃 오류:', error)
            throw error
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                role,
                loading,
                signOut,
                refreshAuth: initializeAuth,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}