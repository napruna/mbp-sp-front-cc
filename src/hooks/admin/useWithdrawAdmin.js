import { useCallback, useEffect, useState } from 'react'
import {
    approveWithdrawRequest,
    getWithdrawRequestList,
} from '../../services/admin/withdrawAdminService'

export function useWithdrawAdmin() {
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState(null)
    const [error, setError] = useState('')

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const list = await getWithdrawRequestList()
            setRequests(list)
        } catch (err) {
            setError(err.message || '탈퇴 신청 목록을 불러오지 못했습니다.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadRequests()
    }, [loadRequests])

    async function handleApprove(requestId) {
        try {
            setProcessingId(requestId)
            setError('')

            await approveWithdrawRequest(requestId)
            await loadRequests()
        } catch (err) {
            setError(err.message || '탈퇴 승인 삭제 처리에 실패했습니다.')
        } finally {
            setProcessingId(null)
        }
    }

    return {
        requests,
        loading,
        error,
        processingId,
        reload: loadRequests,
        approve: handleApprove,
    }
}