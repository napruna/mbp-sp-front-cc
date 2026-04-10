import { supabase } from '../../lib/supabaseClient'

function normalizeCalendarEvents(rows) {
    return (rows || [])
        .map((item) => ({
            applicationId: item.id,
            status: item.status,
            ...item.events,
        }))
        .filter((event) => !!event.id)
        .sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
}

export async function getMyAppliedEventsForCalendar() {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError

    if (!user) {
        return {
            requiresLogin: true,
            events: [],
        }
    }

    const { data, error } = await supabase
        .from('applications')
        .select(`
            id,
            status,
            created_at,
            event_id,
            events (
                id,
                event_name,
                start_at,
                venue,
                image_url,
                capacity_total,
                capacity_current
            )
        `)
        .eq('user_id', user.id)
        .in('status', ['APPLIED', 'PENDING_PAYMENT', 'PAID'])
        .order('created_at', { ascending: false })

    if (error) throw error

    return {
        requiresLogin: false,
        events: normalizeCalendarEvents(data),
    }
}