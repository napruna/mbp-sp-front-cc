import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    createInitialPartnerForm,
    getPartnerDetail,
    savePartner,
    validatePartnerImage,
} from '../../services/admin/adminPartnerService'
import KakaoAddressSearchModal from '../../components/modals/KakaoAddressSearchModal'
import { getPartnerImageUrl } from '../../utils/partnerImage'
import '../../styles/pages/admin/AdminPartnerFormPage.css'

export default function AdminPartnerFormPage() {
    const navigate = useNavigate()
    const { id } = useParams()

    const isEditMode = useMemo(() => Boolean(id), [id])

    const [form, setForm] = useState(createInitialPartnerForm())
    const [loading, setLoading] = useState(false)
    const [pageLoading, setPageLoading] = useState(isEditMode)
    const [pageError, setPageError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState('')
    const [addressModalOpen, setAddressModalOpen] = useState(false)

    useEffect(() => {
        let mounted = true

        async function fetchPartnerDetail() {
            try {
                setPageLoading(true)
                setPageError('')

                const data = await getPartnerDetail(id)

                if (!mounted) return

                setForm(data)
                setImagePreview(data?.image_url || '')
            } catch (error) {
                console.error(error)

                if (!mounted) return

                setPageError('파트너 정보를 불러오지 못했습니다.')
            } finally {
                if (mounted) {
                    setPageLoading(false)
                }
            }
        }

        if (isEditMode) {
            fetchPartnerDetail()
        } else {
            setForm(createInitialPartnerForm())
            setImagePreview('')
            setPageLoading(false)
            setPageError('')
        }

        return () => {
            mounted = false
        }
    }, [id, isEditMode])

    useEffect(() => {
        return () => {
            if (imagePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(imagePreview)
            }
        }
    }, [imagePreview])

    function handleChange(e) {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    function handleAddressComplete(data) {
        setForm((prev) => ({
            ...prev,
            zipcode: data?.zonecode || '',
            address1: data?.address || '',
            building_name: data?.buildingName || '',
            address_type: data?.addressType || '',
        }))

        setAddressModalOpen(false)
    }

    function handleImageChange(e) {
        const file = e.target.files?.[0]
        if (!file) return

        const validation = validatePartnerImage(file)

        if (!validation.isValid) {
            setSubmitError(validation.message)
            setImageFile(null)
            e.target.value = ''
            return
        }

        setSubmitError('')
        setImageFile(file)

        if (imagePreview?.startsWith('blob:')) {
            URL.revokeObjectURL(imagePreview)
        }

        setImagePreview(URL.createObjectURL(file))
    }

    async function handleSubmit(e) {
        e.preventDefault()

        if (!form.partner_name.trim()) {
            setSubmitError('파트너명을 입력해주세요.')
            return
        }

        if (!form.business_reg_no.trim()) {
            setSubmitError('사업자등록번호를 입력해주세요.')
            return
        }

        try {
            setLoading(true)
            setSubmitError('')

            await savePartner({
                id,
                isEditMode,
                form,
                imageFile,
            })

            navigate('/admin/partners')
        } catch (error) {
            console.error(error)
            setSubmitError(isEditMode ? '수정에 실패했습니다.' : '등록에 실패했습니다.')
        } finally {
            setLoading(false)
        }
    }

    function handleBack() {
        navigate('/admin/partners')
    }

    if (pageLoading) {
        return (
            <div className="admin-partner-form-page">
                <div className="admin-partner-form-page__state" aria-live="polite">
                    불러오는 중...
                </div>
            </div>
        )
    }

    if (pageError) {
        return (
            <div className="admin-partner-form-page">
                <div
                    className="admin-partner-form-page__state admin-partner-form-page__state--error"
                    aria-live="polite"
                >
                    {pageError}
                </div>

                <button
                    type="button"
                    className="admin-partner-form-page__back-button"
                    onClick={handleBack}
                >
                    목록으로
                </button>
            </div>
        )
    }

    return (
        <div className="admin-partner-form-page">
            <div className="admin-partner-form-page__header">
                <div className="admin-partner-form-page__title-wrap">
                    <h1 className="admin-partner-form-page__title">
                        {isEditMode ? '파트너 수정' : '파트너 생성'}
                    </h1>
                    <p className="admin-partner-form-page__description">
                        파트너 기본 정보, 주소, 대표 이미지를 등록할 수 있습니다.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-partner-form-page__back-button"
                    onClick={handleBack}
                >
                    목록으로
                </button>
            </div>

            <form className="admin-partner-form" onSubmit={handleSubmit}>
                <section className="admin-partner-form__section">
                    <h2 className="admin-partner-form__section-title">기본 정보</h2>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">파트너명</span>
                        <input
                            type="text"
                            name="partner_name"
                            value={form.partner_name}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">사업자등록번호</span>
                        <input
                            type="text"
                            name="business_reg_no"
                            value={form.business_reg_no}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">상태</span>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">INACTIVE</option>
                            <option value="SUSPENDED">SUSPENDED</option>
                            <option value="DELETE">DELETE</option>
                        </select>
                    </label>
                </section>

                <section className="admin-partner-form__section">
                    <h2 className="admin-partner-form__section-title">주소 정보</h2>

                    <div className="admin-partner-form__grid">
                        <label className="admin-partner-form__field">
                            <span className="admin-partner-form__label">우편번호</span>
                            <input
                                type="text"
                                name="zipcode"
                                value={form.zipcode}
                                onChange={handleChange}
                            />
                        </label>

                        <div className="admin-partner-form__field">
                            <span className="admin-partner-form__label">주소 검색</span>
                            <button
                                type="button"
                                className="admin-partner-form__address-button"
                                onClick={() => setAddressModalOpen(true)}
                            >
                                주소 찾기
                            </button>
                        </div>
                    </div>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">기본 주소</span>
                        <input
                            type="text"
                            name="address1"
                            value={form.address1}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">상세 주소</span>
                        <input
                            type="text"
                            name="address2"
                            value={form.address2}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">건물명</span>
                        <input
                            type="text"
                            name="building_name"
                            value={form.building_name}
                            onChange={handleChange}
                        />
                    </label>
                </section>

                <section className="admin-partner-form__section">
                    <h2 className="admin-partner-form__section-title">설명</h2>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">소개</span>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={5}
                        />
                    </label>
                </section>

                <section className="admin-partner-form__section">
                    <h2 className="admin-partner-form__section-title">대표 이미지</h2>

                    <label className="admin-partner-form__field">
                        <span className="admin-partner-form__label">이미지 파일</span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                    </label>

                    {imagePreview && (
                        <img
                            src={getPartnerImageUrl(imagePreview)}
                            alt="파트너 대표 이미지 미리보기"
                            className="admin-partner-form__preview"
                            onError={(e) => {
                                e.currentTarget.src = getPartnerImageUrl(null)
                            }}
                        />
                    )}
                </section>

                {submitError && (
                    <div
                        className="admin-partner-form__error"
                        aria-live="polite"
                    >
                        {submitError}
                    </div>
                )}

                <button
                    type="submit"
                    className="admin-partner-form__submit-button"
                    disabled={loading}
                >
                    {loading
                        ? isEditMode
                            ? '수정 중...'
                            : '등록 중...'
                        : isEditMode
                            ? '수정하기'
                            : '등록하기'}
                </button>
            </form>

            <KakaoAddressSearchModal
                open={addressModalOpen}
                onClose={() => setAddressModalOpen(false)}
                onComplete={handleAddressComplete}
            />
        </div>
    )
}