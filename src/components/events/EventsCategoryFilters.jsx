import {
    categoryOptions,
    statusOptions,
} from '../../hooks/events/useEventsFilter'

export default function EventsCategoryFilters({
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
}) {
    return (
        <>
            <div className="events-category-row">
                {categoryOptions.map((category) => (
                    <button
                        key={category.value}
                        type="button"
                        className={`events-category-chip ${selectedCategory === category.value ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(category.value)}
                    >
                        {category.label}
                    </button>
                ))}
            </div>

            <div className="events-category-row">
                {statusOptions.map((status) => (
                    <button
                        key={status}
                        type="button"
                        className={`events-category-chip ${selectedStatus === status ? 'active' : ''}`}
                        onClick={() => setSelectedStatus(status)}
                    >
                        {status}
                    </button>
                ))}
            </div>
        </>
    )
}