import { supabase } from '../lib/supabaseClient'

export async function getPartners() {
    const { data, error } = await supabase
        .from('partners')
        .select('*')
        .order('id', { ascending: false })

    if (error) throw error
    return data
}

export async function createPartner(partner) {
    const { data, error } = await supabase
        .from('partners')
        .insert([partner])
        .select()
        .single()

    if (error) throw error
    return data
}

export async function updatePartner(id, partner) {
    const { data, error } = await supabase
        .from('partners')
        .update(partner)
        .eq('id', id)
        .select()
        .single()

    if (error) throw error
    return data
}