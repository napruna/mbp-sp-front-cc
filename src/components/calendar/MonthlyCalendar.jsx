import '../../styles/components/calendar/MonthlyCalendar.css'

function getMonthLabel(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        return ''
    }

    return `${date.getFullYear()}년 ${date.getMonth() + 1}월`
}

function isSameDate(a, b) {
    if (!(a instanceof Date) || Number.isNaN(a.getTime())) return false
    if (!(b instanceof Date) || Number.isNaN(b.getTime())) return false

    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    )
}

function getCalendarDays(currentMonth) {
    if (!(currentMonth instanceof Date) || Number.isNaN(currentMonth.getTime())) {
        return []
    }

    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    const startWeekday = firstDay.getDay()
    const daysInMonth = lastDay.getDate()

    const days = []

    for (let i = 0; i < startWeekday; i += 1) {
        days.push(null)
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        days.push(new Date(year, month, day))
    }

    while (days.length % 7 !== 0) {
        days.push(null)
    }

    return days
}

function buildAppliedDateMap(events = []) {
    const map = new Set()

    events.forEach((event) => {
        if (!event?.start_at) return

        const date = new Date(event.start_at)

        if (Number.isNaN(date.getTime())) return

        const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
        map.add(key)
    })

    return map
}

export default function MonthlyCalendar({
    currentMonth = new Date(),
    events = [],
    onPrevMonth,
    onNextMonth,
}) {
    const today = new Date()
    const safeEvents = Array.isArray(events) ? events : []
    const days = getCalendarDays(currentMonth)
    const appliedDateMap = buildAppliedDateMap(safeEvents)
    const weekdays = ['일', '월', '화', '수', '목', '금', '토']

    return (
        <section className="calendar-section">
            <div className="monthly-calendar">
                <div className="monthly-calendar__header">
                    <button
                        type="button"
                        className="monthly-calendar__nav"
                        onClick={onPrevMonth}
                        aria-label="이전 달 보기"
                    >
                        ‹
                    </button>

                    <div className="monthly-calendar__title">
                        {getMonthLabel(currentMonth)}
                    </div>

                    <button
                        type="button"
                        className="monthly-calendar__nav"
                        onClick={onNextMonth}
                        aria-label="다음 달 보기"
                    >
                        ›
                    </button>
                </div>

                <div className="monthly-calendar__weekdays">
                    {weekdays.map((day) => (
                        <div key={day} className="monthly-calendar__weekday">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="monthly-calendar__grid">
                    {days.map((date, index) => {
                        if (!date) {
                            return (
                                <div
                                    key={`empty-${index}`}
                                    className="monthly-calendar__cell monthly-calendar__cell--empty"
                                    aria-hidden="true"
                                />
                            )
                        }

                        const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
                        const isApplied = appliedDateMap.has(dateKey)
                        const isToday = isSameDate(date, today)

                        return (
                            <div key={dateKey} className="monthly-calendar__cell">
                                <div
                                    className={[
                                        'monthly-calendar__date',
                                        isApplied ? 'monthly-calendar__date--applied' : '',
                                        isToday ? 'monthly-calendar__date--today' : '',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                >
                                    <span>{date.getDate()}</span>
                                    {isToday && (
                                        <small className="monthly-calendar__today-text">
                                            오늘
                                        </small>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="calendar-legend">
                <div className="calendar-legend__item">
                    <span className="calendar-legend__color calendar-legend__color--applied" />
                    <span>내가 신청한 대회</span>
                </div>

                <div className="calendar-legend__item">
                    <span className="calendar-legend__color calendar-legend__color--interest" />
                    <span>나의 관심 대회</span>
                </div>
            </div>
        </section>
    )
}