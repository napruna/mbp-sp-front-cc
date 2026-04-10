import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getAdminPartners } from '../../services/admin/adminPartnerService'
import { getPartnerImageUrl } from '../../utils/partnerImage'
import '../../styles/pages/admin/AdminPartnersPage.css'

const PAGE_SIZE = 5

function getStatusLabel(status) {
    if (status === 'ACTIVE') return '운영중'
    if (status === 'INACTIVE') return '비활성'
    if (status === 'SUSPENDED') return '중지'
    if (status === 'DELETE') return '삭제'
    return status || '-'
}

function getStatusClassName(status) {
    if (status === 'ACTIVE') return 'admin-partner-item__status--active'
    if (status === 'INACTIVE') return 'admin-partner-item__status--inactive'
    if (status === 'SUSPENDED') return 'admin-partner-item__status--suspended'
    if (status === 'DELETE') return 'admin-partner-item__status--delete'
    return ''
}

function buildAddress(partner) {
    const parts = [partner?.address1, partner?.address2].filter(Boolean)
    if (parts.length > 0) return parts.join(' ')
    return '주소 정보 없음'
}

export default function AdminPartnersPage() {
    const navigate = useNavigate()

    const [partners, setPartners] = useState([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [searchText, setSearchText] = useState('')
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

    useEffect(() => {
        let mounted = true

        async function fetchPartners() {
            try {
                setLoading(true)
                setErrorMessage('')

                const data = await getAdminPartners()

                if (!mounted) return

                setPartners(Array.isArray(data) ? data : [])
            } catch (error) {
                console.error(error)

                if (!mounted) return

                setErrorMessage(
                    error?.message || '파트너 목록을 불러오는 중 오류가 발생했습니다.'
                )
                setPartners([])
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        fetchPartners()

        return () => {
            mounted = false
        }
    }, [])

    const filteredPartners = useMemo(() => {
        let result = [...partners]

        if (searchText.trim()) {
            const keyword = searchText.trim().toLowerCase()

            result = result.filter((partner) => {
                const partnerName = partner?.partner_name?.toLowerCase() || ''
                const businessRegNo = partner?.business_reg_no?.toLowerCase() || ''
                const address1 = partner?.address1?.toLowerCase() || ''
                const address2 = partner?.address2?.toLowerCase() || ''
                const buildingName = partner?.building_name?.toLowerCase() || ''

                return (
                    partnerName.includes(keyword) ||
                    businessRegNo.includes(keyword) ||
                    address1.includes(keyword) ||
                    address2.includes(keyword) ||
                    buildingName.includes(keyword)
                )
            })
        }

        return result
    }, [partners, searchText])

    const visiblePartners = useMemo(() => {
        return filteredPartners.slice(0, visibleCount)
    }, [filteredPartners, visibleCount])

    useEffect(() => {
        setVisibleCount(PAGE_SIZE)
    }, [searchText])

    function handleCreateClick() {
        navigate('/admin/partners/new')
    }

    function handleEditClick(partnerId) {
        if (!partnerId) return
        navigate(`/admin/partners/${partnerId}/edit`)
    }

    return (
        <div className="admin-partners-page">
            <div className="admin-partners-page__header">
                <div className="admin-partners-page__title-wrap">
                    <h1 className="admin-partners-page__title">파트너 관리</h1>
                    <p className="admin-partners-page__description">
                        파트너를 조회하고 등록 또는 수정할 수 있습니다.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-partners-page__create-button"
                    onClick={handleCreateClick}
                >
                    파트너 생성
                </button>
            </div>

            <div className="admin-partners-page__search-box">
                <Search size={18} className="admin-partners-page__search-icon" />
                <input
                    type="text"
                    className="admin-partners-page__search-input"
                    placeholder="파트너명, 사업자번호, 주소 검색"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                />
            </div>

            <div className="admin-partners-page__summary">
                총 {filteredPartners.length}개
            </div>

            {loading && (
                <div className="admin-partners-page__empty" aria-live="polite">
                    불러오는 중입니다...
                </div>
            )}

            {!loading && errorMessage && (
                <div
                    className="admin-partners-page__empty admin-partners-page__empty--error"
                    aria-live="polite"
                >
                    {errorMessage}
                </div>
            )}

            {!loading && !errorMessage && filteredPartners.length === 0 && (
                <div className="admin-partners-page__empty">
                    조회된 파트너가 없습니다.
                </div>
            )}

            {!loading && !errorMessage && filteredPartners.length > 0 && (
                <>
                    <div className="admin-partners-page__list">
                        {visiblePartners.map((partner) => (
                            <PartnerCard
                                key={partner?.id ?? `partner-${Math.random()}`}
                                partner={partner}
                                onClick={handleEditClick}
                            />
                        ))}
                    </div>

                    {visibleCount < filteredPartners.length && (
                        <button
                            type="button"
                            className="admin-partners-page__more-button"
                            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        >
                            더 보기
                        </button>
                    )}
                </>
            )}
        </div>
    )
}

function PartnerCard({ partner, onClick }) {
    const [imageSrc, setImageSrc] = useState(getPartnerImageUrl(partner?.image_url))

    useEffect(() => {
        setImageSrc(getPartnerImageUrl(partner?.image_url))
    }, [partner?.image_url])

    const partnerId = partner?.id
    const partnerName = partner?.partner_name || '이름 없음'
    const status = partner?.status || ''

    return (
        <button
            type="button"
            className="admin-partner-item"
            onClick={() => onClick?.(partnerId)}
            disabled={!partnerId}
            aria-label={`${partnerName} 수정 페이지로 이동`}
        >
            <div className="admin-partner-item__image-wrap">
                <img
                    src={imageSrc}
                    alt={partnerName}
                    className="admin-partner-item__image"
                    onError={() => setImageSrc(getPartnerImageUrl(null))}
                />
            </div>

            <div className="admin-partner-item__content">
                <div className="admin-partner-item__top">
                    <span
                        className={`admin-partner-item__status ${getStatusClassName(status)}`}
                    >
                        {getStatusLabel(status)}
                    </span>
                </div>

                <h3 className="admin-partner-item__title">{partnerName}</h3>

                <div className="admin-partner-item__meta">
                    <div>사업자번호: {partner?.business_reg_no || '-'}</div>
                    <div>주소: {buildAddress(partner)}</div>
                    <div>건물명: {partner?.building_name || '-'}</div>
                </div>
            </div>
        </button>
    )
}