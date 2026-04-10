import { useEffect, useRef } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { sortOptions } from '../../hooks/events/useEventsFilter'

export default function EventsSearchSortBar({
    searchText,
    onChangeSearchText,
    sortBy,
    sortMenuOpen,
    setSortMenuOpen,
    setSortBy,
}) {
    const dropdownRef = useRef(null)

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setSortMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [setSortMenuOpen])

    return (
        <div className="events-search-row">
            <div className="events-search-box">
                <Search size={18} className="events-search-icon" />
                <input
                    type="text"
                    className="form-input"
                    placeholder="대회명, 장소, 주소 검색"
                    value={searchText}
                    onChange={(e) => onChangeSearchText(e.target.value)}
                />
            </div>

            <div className="events-sort-wrap" ref={dropdownRef}>
                <button
                    type="button"
                    className="events-sort-button"
                    onClick={() => setSortMenuOpen((prev) => !prev)}
                    title="정렬"
                >
                    <SlidersHorizontal size={18} />
                </button>

                {sortMenuOpen ? (
                    <div className="events-sort-menu">
                        {sortOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                className={`events-sort-menu-item ${sortBy === option.value ? 'active' : ''}`}
                                onClick={() => {
                                    setSortBy(option.value)
                                    setSortMenuOpen(false)
                                }}
                            >
                                <strong>{option.label}</strong>
                                <span>{option.description}</span>
                            </button>
                        ))}
                    </div>
                ) : null}
            </div>
        </div>
    )
}