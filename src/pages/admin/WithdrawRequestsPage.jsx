import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWithdrawAdmin } from '../../hooks/admin/useWithdrawAdmin'
import '../../styles/pages/admin/WithdrawRequestsPage.css'

function formatDateTime(value) {
    if (!value) {
        return '-'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return '-'
    }

    return date.toLocaleString('ko-KR')
}

function getStatusLabel(status) {
    switch (status) {
        case 'REQUESTED':
            return '삭제 대기'
        case 'FAILED':
            return '실패'
        case 'APPROVED':
            return '승인됨'
        case 'PROCESSING':
            return '처리 중'
        case 'COMPLETED':
            return '삭제 완료'
        default:
            return status || '-'
    }
}

export default function WithdrawRequestsPage() {
    const navigate = useNavigate()
    const {
        requests,
        loading,
        error,
        processingId,
        reload,
        approve,
    } = useWithdrawAdmin()

    const visibleRequests = useMemo(() => {
        return requests.filter(
            (item) => item.status === 'REQUESTED' || item.status === 'FAILED'
        )
    }, [requests])

    const requestedCount = useMemo(() => {
        return visibleRequests.filter((item) => item.status === 'REQUESTED').length
    }, [visibleRequests])

    const failedCount = useMemo(() => {
        return visibleRequests.filter((item) => item.status === 'FAILED').length
    }, [visibleRequests])

    async function handleApproveClick(request) {
        const ok = window.confirm(
            [
                '이 탈퇴 신청을 즉시 승인 삭제하시겠습니까?',
                '',
                `이메일: ${request.email || '-'}`,
                `이름: ${request.name || '-'}`,
                '',
                '승인 후에는 실제 삭제 처리로 진행됩니다.',
            ].join('\n')
        )

        if (!ok) {
            return
        }

        await approve(request.id)
    }

    return (
        <div className="withdraw-admin-page">
            <div className="withdraw-admin-page__header">
                <button
                    type="button"
                    className="withdraw-admin-page__back-button"
                    onClick={() => navigate('/admin')}
                >
                    ← 관리자
                </button>

                <h1 className="withdraw-admin-page__title">
                    탈퇴 신청 승인 관리
                </h1>

                <p className="withdraw-admin-page__description">
                    처리할 탈퇴 요청과 실패 건만 표시합니다.
                </p>
            </div>

            <div className="withdraw-admin-page__summary">
                <div className="withdraw-admin-page__summary-card">
                    <div className="withdraw-admin-page__summary-label">
                        처리 대상
                    </div>
                    <div className="withdraw-admin-page__summary-value">
                        {visibleRequests.length}
                    </div>
                </div>

                <div className="withdraw-admin-page__summary-card">
                    <div className="withdraw-admin-page__summary-label">
                        삭제 대기
                    </div>
                    <div className="withdraw-admin-page__summary-value">
                        {requestedCount}
                    </div>
                </div>

                <div className="withdraw-admin-page__summary-card">
                    <div className="withdraw-admin-page__summary-label">
                        실패
                    </div>
                    <div className="withdraw-admin-page__summary-value">
                        {failedCount}
                    </div>
                </div>

                <button
                    type="button"
                    className="withdraw-admin-page__reload-button"
                    onClick={reload}
                    disabled={loading}
                >
                    새로고침
                </button>
            </div>

            {error ? (
                <div className="withdraw-admin-page__error">{error}</div>
            ) : null}

            {loading ? (
                <div className="withdraw-admin-page__empty">
                    탈퇴 신청 목록을 불러오는 중입니다.
                </div>
            ) : null}

            {!loading && visibleRequests.length === 0 ? (
                <div className="withdraw-admin-page__empty">
                    현재 처리할 탈퇴 신청 내역이 없습니다.
                </div>
            ) : null}

            {!loading && visibleRequests.length > 0 ? (
                <div className="withdraw-admin-page__list">
                    {visibleRequests.map((request) => {
                        const isProcessing = processingId === request.id
                        const canApprove = request.status === 'REQUESTED' || request.status === 'FAILED'

                        return (
                            <div
                                key={request.id}
                                className="withdraw-admin-page__card"
                            >
                                <div className="withdraw-admin-page__card-top">
                                    <div>
                                        <div className="withdraw-admin-page__name">
                                            {request.name || '이름 없음'}
                                        </div>
                                        <div className="withdraw-admin-page__email">
                                            {request.email || '-'}
                                        </div>
                                    </div>

                                    <div
                                        className={`withdraw-admin-page__status withdraw-admin-page__status--${String(
                                            request.status || ''
                                        ).toLowerCase()}`}
                                    >
                                        {getStatusLabel(request.status)}
                                    </div>
                                </div>

                                <div className="withdraw-admin-page__info-grid">
                                    <div className="withdraw-admin-page__info-item">
                                        <span className="withdraw-admin-page__label">
                                            신청일시
                                        </span>
                                        <span className="withdraw-admin-page__value">
                                            {formatDateTime(request.requestedAt)}
                                        </span>
                                    </div>

                                    <div className="withdraw-admin-page__info-item">
                                        <span className="withdraw-admin-page__label">
                                            후기 보존
                                        </span>
                                        <span className="withdraw-admin-page__value">
                                            {request.keepReviews ? '예' : '아니오'}
                                        </span>
                                    </div>
                                </div>

                                {request.failReason ? (
                                    <div className="withdraw-admin-page__fail-reason">
                                        실패 사유: {request.failReason}
                                    </div>
                                ) : null}

                                <div className="withdraw-admin-page__actions">
                                    <button
                                        type="button"
                                        className="withdraw-admin-page__approve-button"
                                        disabled={!canApprove || isProcessing}
                                        onClick={() => handleApproveClick(request)}
                                    >
                                        {isProcessing
                                            ? '삭제 승인 처리 중...'
                                            : '즉시 삭제 승인'}
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : null}
        </div>
    )
}