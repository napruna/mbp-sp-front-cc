/*
import { supabase } from '../lib/supabaseClient'

export async function uploadImage(bucketName, file, folder = 'uploads') {
    if (!file) return null

    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`
    const filePath = `${folder}/${fileName}`

    const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file)

    if (uploadError) {
        throw uploadError
    }

    const { data } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath)

    return data.publicUrl
}
*/