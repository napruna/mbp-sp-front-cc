import { useMemo } from 'react'
import {
    getEventApplyCompleteContent,
    getEventApplyCompleteState,
} from '../../services/events/applyCompleteService'

export default function useEventApplyCompletePage({ locationState }) {
    const pageState = useMemo(() => {
        return getEventApplyCompleteState(locationState)
    }, [locationState])

    const content = useMemo(() => {
        return getEventApplyCompleteContent(pageState)
    }, [pageState])

    return {
        ...pageState,
        ...content,
    }
}