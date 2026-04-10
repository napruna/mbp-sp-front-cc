import ReviewListItem from '../../components/review/ReviewListItem'
import { useCommunityPage } from '../../hooks/review'
import '../../styles/pages/community/CommunityPage.css'

export default function CommunityPage() {
    const {
        loading,
        errorMessage,
        reviews,
        search,
        setSearch,
        sort,
        setSort,
    } = useCommunityPage()

    const renderEmptyState = () => {
        if (loading) {
            return (
                <div className="empty-state">
                    <p className="empty-state__title">불러오는 중...</p>
                </div>
            )
        }

        if (errorMessage) {
            return (
                <div className="empty-state">
                    <p className="empty-state__title">{errorMessage}</p>
                </div>
            )
        }

        if (reviews.length === 0) {
            return (
                <div className="empty-state">
                    <p className="empty-state__title">등록된 후기가 없습니다.</p>
                    <p className="empty-state__description">
                        다른 참가자들의 후기가 등록되면 이곳에서 확인할 수 있습니다.
                    </p>
                </div>
            )
        }

        return (
            <div className="community-page__list">
                {reviews.map((review) => (
                    <ReviewListItem
                        key={review.id}
                        review={review}
                        showEventName
                    />
                ))}
            </div>
        )
    }

    return (
        <div className="community-page">
            <div className="community-page__container">
                <div className="page-header">
                    <h1 className="page-title">커뮤니티</h1>
                    <p className="page-subtitle">대회 후기를 찾아보고 살펴보세요</p>
                </div>

                <div className="community-page__controls">
                    <input
                        type="text"
                        className="community-page__search form-input"
                        placeholder="대회명 검색"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="community-page__sort form-select"
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                    >
                        <option value="latest">최신순</option>
                        <option value="popular">인기순</option>
                    </select>
                </div>

                {renderEmptyState()}
            </div>
        </div>
    )
}