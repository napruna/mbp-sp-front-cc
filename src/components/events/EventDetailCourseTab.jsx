import { Download } from 'lucide-react'

export default function EventDetailCourseTab({
    event,
    courseDownloadUrl,
}) {
    const allCourseFiles =
        Array.isArray(event?.event_course_files) && event.event_course_files.length > 0
            ? event.event_course_files
            : event?.course_file_name
                ? [
                    {
                        id: 'legacy-course-file',
                        file_name: event.course_file_name,
                        file_url: courseDownloadUrl || event.course_info_url,
                        file_kind: 'FILE',
                    },
                ]
                : []

    const imageFiles = allCourseFiles.filter((file) => file?.file_kind === 'IMAGE')
    const downloadFiles = allCourseFiles.filter((file) => file?.file_kind !== 'IMAGE')

    return (
        <div className="event-detail-section-stack">
            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">코스 안내 이미지</h2>
                </div>

                {imageFiles.length > 0 ? (
                    <div className="event-course-image-scroll">
                        {imageFiles.map((file, index) => (
                            <div
                                key={file.id || `course-image-${index}`}
                                className="event-course-image-card"
                            >
                                <img
                                    src={file.file_url}
                                    alt={file.file_name || `코스 이미지 ${index + 1}`}
                                    className="event-course-image"
                                />
                                <div className="event-course-image-name">
                                    {file.file_name}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="event-course-empty empty-state">
                        <p className="empty-state__title">등록된 코스 이미지가 없습니다.</p>
                        <p className="empty-state__description">
                            추후 이미지가 등록되면 이곳에서 확인할 수 있습니다.
                        </p>
                    </div>
                )}
            </section>

            <section className="event-detail-section">
                <div className="section-header event-detail-section-header">
                    <h2 className="section-header__title">코스 파일 다운로드</h2>
                </div>

                {downloadFiles.length > 0 ? (
                    <div className="event-course-file-list">
                        {downloadFiles.map((file, index) => (
                            <div
                                key={file.id || `course-file-${index}`}
                                className="event-course-file-item"
                            >
                                <div className="info-row event-course-file-row">
                                    <span className="info-row__label">파일명</span>
                                    <span className="info-row__value event-course-file-name">
                                        {file.file_name}
                                    </span>
                                </div>

                                {file.file_url ? (
                                    <a
                                        href={file.file_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        download={file.file_name || true}
                                        className="event-course-download-button"
                                    >
                                        <Download size={16} />
                                        다운로드
                                    </a>
                                ) : (
                                    <div className="event-course-empty empty-state">
                                        <p className="empty-state__title">다운로드 링크를 만들 수 없습니다.</p>
                                        <p className="empty-state__description">
                                            잠시 후 다시 시도해주세요.
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="event-course-empty empty-state">
                        <p className="empty-state__title">등록된 코스 파일이 없습니다.</p>
                        <p className="empty-state__description">
                            추후 파일이 등록되면 이곳에서 확인할 수 있습니다.
                        </p>
                    </div>
                )}
            </section>
        </div>
    )
}