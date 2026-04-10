export default function EventsSummaryBar({
    totalCount,
    selectedSortLabel,
    onToggleSortMenu,
}) {
    return (
        <div className="events-summary-row">
            <span>총 {totalCount}개 대회</span>
            <button
                type="button"
                className="events-current-sort"
                onClick={onToggleSortMenu}
            >
                {selectedSortLabel}
            </button>
        </div>
    )
}