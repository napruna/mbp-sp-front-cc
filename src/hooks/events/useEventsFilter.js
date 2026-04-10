import { useMemo, useState } from 'react'
import { getEffectiveEventStatus } from '../../services/events'

export const statusOptions = ['전체', '모집중', '종료', '비공개']

export const categoryOptions = [
    { value: 'ALL', label: '전체' },
    { value: 'RUNNING', label: '러닝' },
    { value: 'TRAIL_RUNNING', label: '트레일런' },
    { value: 'CYCLING', label: '사이클' },
    { value: 'MULTI_SPORT', label: '멀티스포츠' },
    { value: 'WATER_SPORT', label: '수상스포츠' },
    { value: 'PET_SPORT', label: 'Pet스포츠' },
]

export const sortOptions = [
    { value: 'latest', label: '최신순', description: '대회 등록 최신순' },
    { value: 'deadline', label: '마감순', description: '접수 마감일 임박 순' },
    { value: 'popular', label: '인기순', description: '신청자 많은 순' },
]

export default function useEventsFilter() {
    const [searchText, setSearchText] = useState('')
    const [selectedStatus, setSelectedStatus] = useState('전체')
    const [selectedCategory, setSelectedCategory] = useState('ALL')
    const [sortBy, setSortBy] = useState('latest')
    const [sortMenuOpen, setSortMenuOpen] = useState(false)

    const selectedSortLabel = useMemo(() => {
        return sortOptions.find((item) => item.value === sortBy)?.label || '최신순'
    }, [sortBy])

    function getFilteredEvents(events = []) {
        let result = [...events]

        // 카테고리 필터 추가
        if (selectedCategory !== 'ALL') {
            result = result.filter((event) => event.category === selectedCategory)
        }

        result = result.filter((event) => {
            const effectiveStatus = getEffectiveEventStatus(event)

            if (selectedStatus === '전체') return true

            if (selectedStatus === '모집중') {
                return effectiveStatus === 'OPEN'
            }

            if (selectedStatus === '종료') {
                return ['CLOSED', 'ENDED', 'CANCELLED'].includes(effectiveStatus)
            }

            if (selectedStatus === '비공개') {
                return ['HIDDEN', 'DRAFT'].includes(effectiveStatus)
            }

            return true
        })

        if (searchText.trim()) {
            const keyword = searchText.trim().toLowerCase()

            result = result.filter((event) => {
                const eventName = event.event_name?.toLowerCase() || ''
                const venue = event.venue?.toLowerCase() || ''
                const address1 = event.address1?.toLowerCase() || ''
                const address2 = event.address2?.toLowerCase() || ''

                return (
                    eventName.includes(keyword) ||
                    venue.includes(keyword) ||
                    address1.includes(keyword) ||
                    address2.includes(keyword)
                )
            })
        }

        return result
    }

    return {
        searchText,
        setSearchText,
        selectedStatus,
        setSelectedStatus,
        selectedCategory,
        setSelectedCategory,
        sortBy,
        setSortBy,
        sortMenuOpen,
        setSortMenuOpen,
        selectedSortLabel,
        getFilteredEvents,
    }
}