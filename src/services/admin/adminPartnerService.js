import { supabase } from '../../lib/supabaseClient'
import { IMAGE_UPLOAD_CONFIG } from '../../config/uploadFileConfig'
import { uploadResizedImage } from '../common/storageService'

export function createInitialPartnerForm() {
    return {
        partner_name: '',
        business_reg_no: '',
        zipcode: '',
        address1: '',
        address2: '',
        building_name: '',
        address_type: '',
        image_url: '',
        description: '',
        status: 'ACTIVE',
    }
}

export function validatePartnerImage(file) {
    if (!file) {
        return {
            isValid: true,
            message: '',
        }
    }

    if (!file.type.startsWith('image/')) {
        return {
            isValid: false,
            message: '이미지 파일만 업로드할 수 있습니다.',
        }
    }

    const maxFileSizeMB = IMAGE_UPLOAD_CONFIG.partner.maxFileSizeMB

    if (file.size > maxFileSizeMB * 1024 * 1024) {
        return {
            isValid: false,
            message: `이미지는 ${maxFileSizeMB}MB 이하 파일만 선택해주세요.`,
        }
    }

    return {
        isValid: true,
        message: '',
    }
}

export async function getAdminPartners() {
    const { data, error } = await supabase
        .from('partners')
        .select(`
            id,
            partner_name,
            business_reg_no,
            zipcode,
            address1,
            address2,
            building_name,
            address_type,
            image_url,
            description,
            status,
            created_at
        `)
        .order('created_at', { ascending: false })

    if (error) throw error
    return Array.isArray(data) ? data : []
}

export async function getPartnerDetail(id) {
    const { data, error } = await supabase
        .from('partners')
        .select('*')
        .eq('id', id)
        .single()

    if (error) throw error

    return {
        partner_name: data?.partner_name || '',
        business_reg_no: data?.business_reg_no || '',
        zipcode: data?.zipcode || '',
        address1: data?.address1 || '',
        address2: data?.address2 || '',
        building_name: data?.building_name || '',
        address_type: data?.address_type || '',
        image_url: data?.image_url || '',
        description: data?.description || '',
        status: data?.status || 'ACTIVE',
    }
}

export async function savePartner({
    id,
    isEditMode,
    form,
    imageFile,
}) {
    const imageUrl = await uploadResizedImage({
        bucketName: 'partner-images',
        file: imageFile,
        oldFileUrlOrPath: form.image_url,
        resizeConfig: IMAGE_UPLOAD_CONFIG.partner,
        fileNamePrefix: 'partner',
    })

    const payload = {
        partner_name: form.partner_name.trim(),
        business_reg_no: form.business_reg_no.trim(),
        zipcode: form.zipcode.trim(),
        address1: form.address1.trim(),
        address2: form.address2.trim(),
        building_name: form.building_name.trim(),
        address_type: form.address_type.trim(),
        image_url: imageUrl,
        description: form.description.trim(),
        status: form.status,
    }

    if (isEditMode) {
        const { error } = await supabase
            .from('partners')
            .update(payload)
            .eq('id', id)

        if (error) throw error
        return
    }

    const { error } = await supabase
        .from('partners')
        .insert([payload])

    if (error) throw error
}