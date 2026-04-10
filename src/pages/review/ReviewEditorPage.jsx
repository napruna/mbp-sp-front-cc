import { useNavigate, useParams } from 'react-router-dom'
import { useReviewEditorPage } from '../../hooks/review'
import '../../styles/pages/review/ReviewEditorPage.css'

export default function ReviewEditorPage() {
    const navigate = useNavigate()
    const { eventId } = useParams()

    const {
        fileInputRef,
        loading,
        saving,
        title,
        setTitle,
        content,
        setContent,
        rating,
        setRating,
        errorMessage,
        selectedFiles,
        existingImages,
        previewUrls,
        handleFileChange,
        handleRemoveSelectedImage,
        handleSubmit,
    } = useReviewEditorPage({
        eventId,
        navigate,
    })

    if (loading) {
        return (
            <div className="review-editor-page">
                <div className="review-editor-page__container">
                    <div className="empty-state">불러오는 중...</div>
                </div>
            </div>
        )
    }

    return (
        <div className="review-editor-page">
            <div className="review-editor-page__container">
                <div className="page-header">
                    <h1 className="page-title">후기 작성</h1>
                    <p className="page-subtitle">대회 경험을 자유롭게 남겨주세요</p>
                </div>

                <form className="review-editor-form" onSubmit={handleSubmit}>
                    <div className="form-section">
                        <label className="form-label">평점</label>
                        <select
                            className="form-select review-editor-form__select"
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                        >
                            <option value="5">5점</option>
                            <option value="4">4점</option>
                            <option value="3">3점</option>
                            <option value="2">2점</option>
                            <option value="1">1점</option>
                        </select>
                    </div>

                    <div className="form-section">
                        <label className="form-label form-label--required">제목</label>
                        <input
                            type="text"
                            className="form-input review-editor-form__input"
                            placeholder="후기 제목을 입력해주세요."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="form-section">
                        <label className="form-label form-label--required">내용</label>
                        <textarea
                            className="form-textarea review-editor-form__textarea"
                            placeholder="대회 경험을 자유롭게 남겨주세요."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
                    </div>

                    <div className="form-section">
                        <label className="form-label">이미지 업로드 (현재 1장만 가능)</label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                        />

                        {selectedFiles.length > 0 && (
                            <div className="review-editor-image-preview-list">
                                {previewUrls.map((item) => (
                                    <div key={item.url} className="review-editor-image-preview-card">
                                        <img
                                            src={item.url}
                                            alt={item.name}
                                            className="review-editor-image-preview"
                                        />
                                        <div className="review-editor-image-name">{item.name}</div>
                                        <button
                                            type="button"
                                            className="review-editor-image-remove"
                                            onClick={handleRemoveSelectedImage}
                                        >
                                            선택 해제
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {selectedFiles.length === 0 && existingImages.length > 0 && (
                            <div className="review-editor-image-preview-list">
                                {existingImages.map((image) => (
                                    <div key={image.id} className="review-editor-image-preview-card">
                                        <img
                                            src={image.image_url}
                                            alt={image.file_name || '후기 이미지'}
                                            className="review-editor-image-preview"
                                        />
                                        <div className="review-editor-image-name">
                                            {image.file_name || '기존 이미지'}
                                        </div>
                                        <div className="review-editor-form__help">
                                            새 이미지를 선택하면 기존 이미지는 새 이미지로 교체됩니다.
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {errorMessage && <p className="form-error">{errorMessage}</p>}

                    <div className="review-editor-form__actions btn-group">
                        <button
                            type="button"
                            className="review-editor-form__secondary btn btn--secondary"
                            onClick={() => navigate(-1)}
                        >
                            취소
                        </button>

                        <button
                            type="submit"
                            className="review-editor-form__primary btn btn--primary"
                            disabled={saving}
                        >
                            {saving ? '저장 중...' : '저장하기'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}