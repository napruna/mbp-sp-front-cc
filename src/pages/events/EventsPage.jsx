import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    EventList,
    EventsCategoryFilters,
    EventsSearchSortBar,
    EventsSummaryBar,
} from '../../components/events'
import {
    useEventsFilter,
    useEventsPageData,
} from '../../hooks/events'
import '../../styles/pages/events/EventsPage.css'

export default function EventsPage() {
    const navigate = useNavigate()

    const filter = useEventsFilter()

    const {
        events,
        loading,
        errorMessage,
        restoreScrollAfterRender,
    } = useEventsPageData({
        selectedCategory: filter.selectedCategory,
        sortBy: filter.sortBy,
    })

    const filteredEvents = useMemo(() => {
        return filter.getFilteredEvents(events)
    }, [
        events,
        filter.searchText,
        filter.selectedStatus,
    ])

    useEffect(() => {
        const cleanup = restoreScrollAfterRender(filteredEvents.length)
        return cleanup
    }, [loading, filteredEvents.length, restoreScrollAfterRender])

    return (
        <div className="events-page">
            <EventsSearchSortBar
                searchText={filter.searchText}
                onChangeSearchText={filter.setSearchText}
                sortBy={filter.sortBy}
                sortMenuOpen={filter.sortMenuOpen}
                setSortMenuOpen={filter.setSortMenuOpen}
                setSortBy={filter.setSortBy}
            />

            <EventsCategoryFilters
                selectedCategory={filter.selectedCategory}
                setSelectedCategory={filter.setSelectedCategory}
                selectedStatus={filter.selectedStatus}
                setSelectedStatus={filter.setSelectedStatus}
            />

            <EventsSummaryBar
                totalCount={filteredEvents.length}
                selectedSortLabel={filter.selectedSortLabel}
                onToggleSortMenu={() => filter.setSortMenuOpen((prev) => !prev)}
            />

            {loading ? (
                <div className="empty-state">
                    <p className="empty-state__title">대회 목록을 불러오는 중입니다.</p>
                    <p className="empty-state__description">잠시만 기다려주세요.</p>
                </div>
            ) : null}

            {!loading && errorMessage ? (
                <div className="empty-state">
                    <p className="empty-state__title">대회 목록을 불러오지 못했습니다.</p>
                    <p className="eempty-state__description">
                        {errorMessage}
                    </p>
                </div>
            ) : null}

            {!loading && !errorMessage && filteredEvents.length === 0 ? (
                <div className="empty-state">
                    <p className="empty-state__title">조회된 대회가 없습니다.</p>
                    <p className="empty-state__description">
                        검색 조건을 변경해서 다시 확인해보세요.
                    </p>
                </div>
            ) : null}

            {!loading && !errorMessage && filteredEvents.length > 0 ? (
                <EventList
                    events={filteredEvents}
                    onClickEvent={(event) => {
                        sessionStorage.setItem('events_scroll', String(window.scrollY))
                        navigate(`/events/${event.id}`)
                    }}
                />
            ) : null}
        </div>
    )
}