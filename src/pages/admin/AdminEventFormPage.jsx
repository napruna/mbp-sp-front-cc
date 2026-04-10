import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    createInitialEventForm,
    getEventDetail,
    getPartnerOptions,
    saveEvent,
    validateCourseFile,
    validateEventImage,
} from '../../services/admin/adminEventService'
import KakaoAddressSearchModal from '../../components/modals/KakaoAddressSearchModal'
import '../../styles/pages/admin/AdminEventFormPage.css'
import { getEventImageUrl } from '../../utils/eventImage'

const categoryOptions = [
    { value: 'RUNNING', label: '러닝' },
    { value: 'TRAIL_RUNNING', label: '트레일런' },
    { value: 'CYCLING', label: '사이클' },
    { value: 'MULTI_SPORT', label: '멀티스포츠' },
    { value: 'WATER_SPORT', label: '수상스포츠' },
    { value: 'PET_SPORT', label: 'Pet스포츠' },
]

export default function AdminEventFormPage() {
    const navigate = useNavigate()
    const { id } = useParams()

    const isEditMode = useMemo(() => Boolean(id), [id])

    const [form, setForm] = useState(createInitialEventForm())
    const [loading, setLoading] = useState(false)
    const [pageLoading, setPageLoading] = useState(isEditMode)
    const [pageError, setPageError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState('')
    const [courseFiles, setCourseFiles] = useState([])
    const [existingCourseFiles, setExistingCourseFiles] = useState([])
    const [removedExistingCourseFileIds, setRemovedExistingCourseFileIds] = useState([])
    const [partners, setPartners] = useState([])
    const [addressModalOpen, setAddressModalOpen] = useState(false)

    useEffect(() => {
        let mounted = true

        async function fetchPartners() {
            try {
                const data = await getPartnerOptions()
                if (!mounted) return

                setPartners(Array.isArray(data) ? data : [])
            } catch (error) {
                console.error('파트너 목록 조회 실패:', error)
                if (!mounted) return
                setPartners([])
                setPageError('파트너 목록을 불러오지 못했습니다.')
            }
        }

        async function fetchEventDetail() {
            try {
                setPageLoading(true)
                setPageError('')

                const data = await getEventDetail(id)
                if (!mounted) return

                setForm(data)
                setImagePreview(data?.image_url || '')
                setExistingCourseFiles(Array.isArray(data?.event_course_files) ? data.event_course_files : [])
                setRemovedExistingCourseFileIds([])
                setCourseFiles([])
            } catch (error) {
                console.error(error)
                if (!mounted) return
                setPageError('대회 정보를 불러오지 못했습니다.')
            } finally {
                if (mounted) {
                    setPageLoading(false)
                }
            }
        }

        fetchPartners()

        if (isEditMode) {
            fetchEventDetail()
        } else {
            setForm(createInitialEventForm())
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

    function handleFeeOptionChange(index, field, value) {
        setForm((prev) => ({
            ...prev,
            fee_options: (prev.fee_options || []).map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        [field]: value,
                    }
                    : item
            ),
        }))
    }

    function handleAddFeeOption() {
        setForm((prev) => ({
            ...prev,
            fee_options: [
                ...(prev.fee_options || []),
                {
                    option_name: '',
                    price: '0',
                },
            ],
        }))
    }

    function handleRemoveFeeOption(index) {
        setForm((prev) => ({
            ...prev,
            fee_options: (prev.fee_options || []).filter(
                (_, itemIndex) => itemIndex !== index
            ),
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

        const validation = validateEventImage(file)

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

    function handleCourseFileChange(e) {
        const selectedFiles = Array.from(e.target.files || [])
        if (selectedFiles.length === 0) return

        for (const file of selectedFiles) {
            const validation = validateCourseFile(file)

            if (!validation.isValid) {
                setSubmitError(validation.message)
                e.target.value = ''
                return
            }
        }

        setSubmitError('')

        setCourseFiles((prev) => {
            const mergedFiles = [...prev]

            for (const file of selectedFiles) {
                const exists = mergedFiles.some(
                    (item) =>
                        item.name === file.name &&
                        item.size === file.size &&
                        item.lastModified === file.lastModified
                )

                if (!exists) {
                    mergedFiles.push(file)
                }
            }

            setForm((prevForm) => ({
                ...prevForm,
                course_file_name: `${mergedFiles.length}개 새 파일 선택`,
            }))

            return mergedFiles
        })

        e.target.value = ''
    }

    /* 함수 요약, 유의 사항
    저장 전 새로 선택한 파일 목록에서 1개를 제거합니다.
    DB에 이미 저장된 기존 파일은 삭제하지 않고, 새 선택 파일만 제거합니다.
    */
    function handleRemoveSelectedCourseFile(targetIndex) {
        setCourseFiles((prev) => {
            const nextFiles = prev.filter((_, index) => index !== targetIndex)

            setForm((prevForm) => ({
                ...prevForm,
                course_file_name: nextFiles.length > 0
                    ? `${nextFiles.length}개 새 파일 선택`
                    : '',
            }))

            return nextFiles
        })
    }

    /* 함수 요약, 유의 사항
    수정 화면에서 이미 저장된 기존 코스 파일을 삭제 대상으로 표시합니다.
    실제 DB/스토리지 삭제는 저장 시점에 처리됩니다.
    */
    function handleRemoveExistingCourseFile(fileId) {
        setExistingCourseFiles((prev) => prev.filter((item) => item.id !== fileId))
        setRemovedExistingCourseFileIds((prev) => (
            prev.includes(fileId) ? prev : [...prev, fileId]
        ))
    }

    async function handleSubmit(e) {
        e.preventDefault()

        if (!form.partner_id) {
            setSubmitError('파트너를 선택해주세요.')
            return
        }

        if (!form.event_name.trim()) {
            setSubmitError('대회명을 입력해주세요.')
            return
        }

        if (!form.start_at) {
            setSubmitError('대회 일시를 입력해주세요.')
            return
        }

        if (form.registration_deadline && form.start_at) {
            if (new Date(form.registration_deadline) > new Date(form.start_at)) {
                setSubmitError('접수 마감일은 대회 시작일보다 이전이어야 합니다.')
                return
            }
        }

        const hasFeeOptions = Array.isArray(form.fee_options) && form.fee_options.length > 0

        if (hasFeeOptions) {
            const invalidOption = form.fee_options.find((item) => {
                const optionName = String(item?.option_name || '').trim()
                const price = Number(item?.price)

                return !optionName || Number.isNaN(price) || price < 0
            })

            if (invalidOption) {
                setSubmitError('참가 옵션명과 금액을 올바르게 입력해주세요.')
                return
            }
        }

        try {
            setLoading(true)
            setSubmitError('')

            await saveEvent({
                id,
                isEditMode,
                form,
                imageFile,
                courseFiles,
                existingCourseFiles,
                removedExistingCourseFileIds,
            })

            navigate('/admin/events')
        } catch (error) {
            console.error(error)
            setSubmitError(isEditMode ? '수정에 실패했습니다.' : '등록에 실패했습니다.')
        } finally {
            setLoading(false)
        }
    }

    function handleBack() {
        navigate('/admin/events')
    }

    if (pageLoading) {
        return (
            <div className="admin-event-form-page">
                <div className="admin-event-form-page__state" aria-live="polite">
                    불러오는 중...
                </div>
            </div>
        )
    }

    if (pageError) {
        return (
            <div className="admin-event-form-page">
                <div
                    className="admin-event-form-page__state admin-event-form-page__state--error"
                    aria-live="polite"
                >
                    {pageError}
                </div>

                <button
                    type="button"
                    className="admin-event-form-page__back-button"
                    onClick={handleBack}
                >
                    목록으로
                </button>
            </div>
        )
    }

    return (
        <div className="admin-event-form-page">
            <div className="admin-event-form-page__header">
                <div className="admin-event-form-page__title-wrap">
                    <h1 className="admin-event-form-page__title">
                        {isEditMode ? '대회 수정' : '대회 생성'}
                    </h1>
                    <p className="admin-event-form-page__description">
                        대회의 기본 정보, 장소, 대표 이미지와 코스 파일을 등록할 수 있습니다.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-event-form-page__back-button"
                    onClick={handleBack}
                >
                    목록으로
                </button>
            </div>

            <form className="admin-event-form" onSubmit={handleSubmit}>
                <section className="admin-event-form__section">
                    <h2 className="admin-event-form__section-title">기본 정보</h2>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">파트너 선택</span>
                        <select
                            name="partner_id"
                            value={form.partner_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">파트너를 선택하세요</option>
                            {partners.map((partner) => (
                                <option key={partner.id} value={partner.id}>
                                    {partner.partner_name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">대회명</span>
                        <input
                            type="text"
                            name="event_name"
                            value={form.event_name}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <div className="admin-event-form__grid">
                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">대회 일시</span>
                            <input
                                type="datetime-local"
                                name="start_at"
                                value={form.start_at}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">접수 마감</span>
                            <input
                                type="datetime-local"
                                name="registration_deadline"
                                value={form.registration_deadline}
                                onChange={handleChange}
                            />
                        </label>
                    </div>

                    <div className="admin-event-form__grid">
                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">카테고리</span>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            >
                                {categoryOptions.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">상태</span>
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="DRAFT">DRAFT</option>
                                <option value="OPEN">OPEN</option>
                                <option value="CLOSED">CLOSED</option>
                                <option value="CANCELLED">CANCELLED</option>
                                <option value="ENDED">ENDED</option>
                                <option value="HIDDEN">HIDDEN</option>
                            </select>
                        </label>
                    </div>
                </section>

                <section className="admin-event-form__section">
                    <h2 className="admin-event-form__section-title">장소 정보</h2>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">장소명</span>
                        <input
                            type="text"
                            name="venue"
                            value={form.venue}
                            onChange={handleChange}
                        />
                    </label>

                    <div className="admin-event-form__grid">
                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">우편번호</span>
                            <input
                                type="text"
                                name="zipcode"
                                value={form.zipcode}
                                onChange={handleChange}
                            />
                        </label>

                        <div className="admin-event-form__field">
                            <span className="admin-event-form__label">주소 검색</span>
                            <button
                                type="button"
                                className="admin-event-form__address-button"
                                onClick={() => setAddressModalOpen(true)}
                            >
                                주소 찾기
                            </button>
                        </div>
                    </div>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">기본 주소</span>
                        <input
                            type="text"
                            name="address1"
                            value={form.address1}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">상세 주소</span>
                        <input
                            type="text"
                            name="address2"
                            value={form.address2}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">건물명</span>
                        <input
                            type="text"
                            name="building_name"
                            value={form.building_name}
                            onChange={handleChange}
                        />
                    </label>
                </section>

                <section className="admin-event-form__section">
                    <h2 className="admin-event-form__section-title">상세 정보</h2>

                    <div className="admin-event-form__grid">
                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">기본 참가비</span>
                            <input
                                type="number"
                                name="entry_fee"
                                value={form.entry_fee}
                                onChange={handleChange}
                                min="0"
                            />
                        </label>

                        <label className="admin-event-form__field">
                            <span className="admin-event-form__label">모집 정원</span>
                            <input
                                type="number"
                                name="capacity_total"
                                value={form.capacity_total}
                                onChange={handleChange}
                                min="0"
                            />
                        </label>
                    </div>

                    <div className="admin-event-form__field">
                        <span className="admin-event-form__label">참가 옵션</span>

                        <div className="admin-event-form__help-text">
                            참가 옵션을 하나도 등록하지 않으면 기본 참가비가 사용됩니다.
                        </div>

                        <div className="admin-event-form__fee-option-list">
                            {(form.fee_options || []).map((item, index) => (
                                <div
                                    key={`fee-option-${index}`}
                                    className="admin-event-form__fee-option-row"
                                >
                                    <input
                                        type="text"
                                        value={item.option_name}
                                        onChange={(e) =>
                                            handleFeeOptionChange(
                                                index,
                                                'option_name',
                                                e.target.value
                                            )
                                        }
                                        placeholder="예: 1km"
                                    />

                                    <input
                                        type="number"
                                        value={item.price}
                                        onChange={(e) =>
                                            handleFeeOptionChange(
                                                index,
                                                'price',
                                                e.target.value
                                            )
                                        }
                                        min="0"
                                        placeholder="금액"
                                    />

                                    <button
                                        type="button"
                                        className="admin-event-form__fee-option-remove"
                                        onClick={() => handleRemoveFeeOption(index)}
                                    >
                                        삭제
                                    </button>
                                </div>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="admin-event-form__fee-option-add"
                            onClick={handleAddFeeOption}
                        >
                            옵션 추가
                        </button>
                    </div>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">대회 소개</span>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={5}
                        />
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">외부 신청 URL</span>
                        <input
                            type="url"
                            name="external_apply_url"
                            value={form.external_apply_url || ''}
                            onChange={handleChange}
                            placeholder="https://example.com/apply"
                        />
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">참가 자격</span>
                        <textarea
                            name="target_audience"
                            value={form.target_audience}
                            onChange={handleChange}
                            rows={4}
                        />
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">제공 물품</span>
                        <textarea
                            name="items_provided"
                            value={form.items_provided}
                            onChange={handleChange}
                            rows={4}
                        />
                    </label>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">유의사항</span>
                        <textarea
                            name="precautions"
                            value={form.precautions}
                            onChange={handleChange}
                            rows={4}
                        />
                    </label>
                </section>

                <section className="admin-event-form__section">
                    <h2 className="admin-event-form__section-title">대표 이미지</h2>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">이미지 파일</span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                    </label>

                    {imagePreview && (
                        <img
                            src={getEventImageUrl(imagePreview)}
                            alt="대표 이미지 미리보기"
                            className="admin-event-form__preview"
                        />
                    )}
                </section>

                <section className="admin-event-form__section">
                    <h2 className="admin-event-form__section-title">코스 정보 파일</h2>

                    <label className="admin-event-form__field">
                        <span className="admin-event-form__label">코스 파일</span>
                        <input type="file" multiple onChange={handleCourseFileChange} />
                    </label>

                    {existingCourseFiles.length > 0 && (
                        <div className="admin-event-form__file-name">
                            기존 업로드 파일
                            <ul className="admin-event-form__course-file-list">
                                {existingCourseFiles.map((file) => (
                                    <li key={file.id} className="admin-event-form__course-file-item">
                                        <div className="admin-event-form__course-file-text">
                                            [{file.file_kind === 'IMAGE' ? '이미지' : '파일'}] {file.file_name}
                                        </div>

                                        <div className="admin-event-form__course-file-actions">
                                            <a
                                                href={file.file_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="admin-event-form__download-button"
                                                download={file.file_name || true}
                                            >
                                                다운로드
                                            </a>

                                            <button
                                                type="button"
                                                className="admin-event-form__fee-option-remove"
                                                onClick={() => handleRemoveExistingCourseFile(file.id)}
                                            >
                                                삭제
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {courseFiles.length > 0 && (
                        <div className="admin-event-form__file-name">
                            새로 선택한 파일
                            <ul className="admin-event-form__course-file-list">
                                {courseFiles.map((file, index) => (
                                    <li key={`${file.name}-${file.lastModified}-${index}`} className="admin-event-form__course-file-item">
                                        <div className="admin-event-form__course-file-text">
                                            [{file.type?.startsWith('image/') ? '이미지' : '파일'}] {file.name}
                                        </div>

                                        <div className="admin-event-form__course-file-actions">
                                            <button
                                                type="button"
                                                className="admin-event-form__fee-option-remove"
                                                onClick={() => handleRemoveSelectedCourseFile(index)}
                                            >
                                                선택 해제
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>

                {submitError && (
                    <div className="admin-event-form__error" aria-live="polite">
                        {submitError}
                    </div>
                )}

                <button
                    type="submit"
                    className="admin-event-form__submit-button"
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