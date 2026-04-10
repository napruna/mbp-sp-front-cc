import { supabase } from '../../lib/supabaseClient'

export async function getUpcomingEvents(limit = 5) {
    const now = new Date().toISOString()

    const { data, error } = await supabase
        .from('events')
        .select(`
            id,
            event_name,
            start_at,
            registration_deadline,
            category,
            venue,
            image_url,
            entry_fee,
            capacity_total,
            capacity_current,
            status
        `)
        .eq('status', 'OPEN')
        .gte('start_at', now)
        .or(`registration_deadline.is.null,registration_deadline.gte.${now}`)
        .order('start_at', { ascending: true })
        .limit(limit)

    if (error) throw error
    return data || []
}

export async function getAdminEvents() {
    const { data, error } = await supabase
        .from('events')
        .select(`
            id,
            event_name,
            category,
            start_at,
            registration_deadline,
            venue,
            address1,
            address2,
            status,
            created_at,
            capacity_total,
            capacity_current,
            image_url,
            partners (
                id,
                partner_name
            )
        `)
        .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
}

export async function getPublicEvents({
    category = 'ALL',
    sortBy = 'latest',
} = {}) {
    let query = supabase
        .from('events')
        .select(`
            id,
            event_name,
            start_at,
            venue,
            address1,
            address2,
            image_url,
            entry_fee,
            event_fee_options (
                id,
                option_name,
                price,
                sort_order,
                is_active
            ),
            capacity_total,
            capacity_current,
            status,
            category,
            registration_deadline,
            created_at
        `)
        .in('status', ['OPEN', 'CLOSED', 'ENDED', 'CANCELLED'])

    if (category !== 'ALL') {
        query = query.eq('category', category)
    }

    if (sortBy === 'latest') {
        query = query.order('created_at', { ascending: false })
    }

    if (sortBy === 'deadline') {
        query = query.order('registration_deadline', { ascending: true })
    }

    if (sortBy === 'popular') {
        query = query.order('capacity_current', { ascending: false })
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
}

export async function createEvent(event) {
    const { data, error } = await supabase
        .from('events')
        .insert([event])
        .select()
        .single()

    if (error) throw error
    return data
}

export async function updateEvent(id, event) {
    const { data, error } = await supabase
        .from('events')
        .update(event)
        .eq('id', id)
        .select()
        .single()

    if (error) throw error
    return data
}

export async function getPublicEventDetail(eventId) {
    const { data, error } = await supabase
        .from('events')
        .select(`
            id,
            partner_id,
            event_name,
            start_at,
            registration_deadline,
            category,
            venue,
            zipcode,
            address1,
            address2,
            building_name,
            address_type,
            image_url,
            description,
            external_apply_url,
            target_audience,
            items_provided,
            precautions,
            entry_fee,
            event_fee_options (
                id,
                option_name,
                price,
                sort_order,
                is_active
            ),
            event_course_files (
                id,
                file_name,
                file_url,
                storage_path,
                file_kind,
                mime_type,
                sort_order,
                created_at
            ),
            course_info_url,
            course_file_name,
            capacity_total,
            capacity_current,
            status,
            created_at,
            updated_at
        `)
        .eq('id', eventId)
        .single()

    if (error) throw error

    return {
        ...data,
        event_fee_options: Array.isArray(data?.event_fee_options)
            ? data.event_fee_options
                .filter((item) => item?.is_active !== false)
                .sort((a, b) => (a?.sort_order || 0) - (b?.sort_order || 0))
            : [],
        event_course_files: Array.isArray(data?.event_course_files)
            ? data.event_course_files
                .sort((a, b) => (a?.sort_order || 0) - (b?.sort_order || 0))
            : [],
    }
}

export async function getCurrentUserOrNull() {
    const {
        data: { session },
        error,
    } = await supabase.auth.getSession()

    if (error) throw error

    return session?.user ?? null
}

export async function getMyEventApplicationOrNull(eventId) {
    const user = await getCurrentUserOrNull()

    if (!user) {
        return null
    }

    const { data, error } = await supabase
        .from('applications')
        .select(`
            id,
            status,
            order_id,
            amount,
            fee_option_id,
            fee_option_name
        `)
        .eq('event_id', eventId)
        .eq('user_id', user.id)
        .maybeSingle()

    if (error) throw error

    return data ?? null
}