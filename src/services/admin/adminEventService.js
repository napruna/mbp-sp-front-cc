import { supabase } from '../../lib/supabaseClient'
import {
    IMAGE_UPLOAD_CONFIG,
    FILE_UPLOAD_CONFIG,
} from '../../config/uploadFileConfig'
import {
    deleteStorageFilesIfExist,
    uploadFiles,
    uploadResizedImage,
} from '../common/storageService'

export function toDatetimeLocalValue(value) {
    if (!value) return ''

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    return `${year}-${month}-${day}T${hours}:${minutes}`
}

export function createInitialEventForm() {
    return {
        partner_id: '',
        event_name: '',
        start_at: '',
        registration_deadline: '',
        category: 'RUNNING',
        venue: '',
        zipcode: '',
        address1: '',
        address2: '',
        building_name: '',
        address_type: '',
        image_url: '',
        description: '',
        external_apply_url: '',
        target_audience: '',
        items_provided: '',
        precautions: '',
        entry_fee: 0,
        fee_options: [],
        course_info_url: '',
        course_file_name: '',
        capacity_total: 0,
        status: 'OPEN',
    }
}

export async function getPartnerOptions() {
    const { data, error } = await supabase
        .from('partners')
        .select('id, partner_name')
        .order('partner_name', { ascending: true })

    if (error) throw error
    return Array.isArray(data) ? data : []
}

export async function getEventDetail(id) {
    const { data, error } = await supabase
        .from('events')
        .select(`
            *,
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
            )
        `)
        .eq('id', id)
        .single()

    if (error) throw error

    const feeOptions = Array.isArray(data?.event_fee_options)
        ? data.event_fee_options
            .filter((item) => item?.is_active !== false)
            .sort((a, b) => (a?.sort_order || 0) - (b?.sort_order || 0))
            .map((item, index) => ({
                id: item?.id,
                option_name: item?.option_name || '',
                price: String(item?.price ?? 0),
                sort_order: item?.sort_order ?? index,
                is_active: item?.is_active ?? true,
            }))
        : []

    return {
        partner_id: data?.partner_id || '',
        event_name: data?.event_name || '',
        start_at: toDatetimeLocalValue(data?.start_at),
        registration_deadline: toDatetimeLocalValue(data?.registration_deadline),
        category: data?.category || 'RUNNING',
        venue: data?.venue || '',
        zipcode: data?.zipcode || '',
        address1: data?.address1 || '',
        address2: data?.address2 || '',
        building_name: data?.building_name || '',
        address_type: data?.address_type || '',
        image_url: data?.image_url || '',
        description: data?.description || '',
        external_apply_url: data?.external_apply_url || '',
        target_audience: data?.target_audience || '',
        items_provided: data?.items_provided || '',
        precautions: data?.precautions || '',
        entry_fee: data?.entry_fee || 0,
        fee_options: feeOptions,
        event_course_files: Array.isArray(data?.event_course_files)
            ? data.event_course_files
                .sort((a, b) => (a?.sort_order || 0) - (b?.sort_order || 0))
            : [],
        course_info_url: data?.course_info_url || '',
        course_file_name: data?.course_file_name || '',
        capacity_total: data?.capacity_total || 0,
        status: data?.status || 'OPEN',
    }
}

export function validateCourseFile(file) {
    if (!file) {
        return {
            isValid: true,
            message: '',
        }
    }

    const maxFileSizeMB = FILE_UPLOAD_CONFIG.course.maxFileSizeMB

    if (file.size > maxFileSizeMB * 1024 * 1024) {
        return {
            isValid: false,
            message: `코스 파일은 ${maxFileSizeMB}MB 이하만 업로드할 수 있습니다.`,
        }
    }

    return {
        isValid: true,
        message: '',
    }
}

export function validateEventImage(file) {
    if (!file) {
        return {
            isValid: true,
            message: '',
        }
    }

    if (!file.type.startsWith('image/')) {
        return {
            isValid: false,
            message: '대표 이미지는 이미지 파일만 업로드할 수 있습니다.',
        }
    }

    const maxFileSizeMB = IMAGE_UPLOAD_CONFIG.event.maxFileSizeMB

    if (file.size > maxFileSizeMB * 1024 * 1024) {
        return {
            isValid: false,
            message: `대표 이미지는 ${maxFileSizeMB}MB 이하 파일만 선택해주세요.`,
        }
    }

    return {
        isValid: true,
        message: '',
    }
}

export async function saveEvent({
    id,
    isEditMode,
    form,
    imageFile,
    courseFiles,
    existingCourseFiles,
    removedExistingCourseFileIds,
}) {
    const imageUrl = await uploadResizedImage({
        bucketName: 'event-images',
        file: imageFile,
        oldFileUrlOrPath: form.image_url,
        resizeConfig: IMAGE_UPLOAD_CONFIG.event,
        fileNamePrefix: 'event',
    })

    const normalizedFeeOptionsForEntryFee = Array.isArray(form.fee_options)
        ? form.fee_options
            .map((item) => Number(item?.price || 0))
            .filter((price) => !Number.isNaN(price) && price >= 0)
        : []

    const autoEntryFee =
        normalizedFeeOptionsForEntryFee.length > 0
            ? Math.min(...normalizedFeeOptionsForEntryFee)
            : Number(form.entry_fee || 0)

    const payload = {
        partner_id: Number(form.partner_id),
        event_name: form.event_name.trim(),
        start_at: form.start_at || null,
        registration_deadline: form.registration_deadline || null,
        category: form.category,
        venue: form.venue.trim(),
        zipcode: form.zipcode.trim(),
        address1: form.address1.trim(),
        address2: form.address2.trim(),
        building_name: form.building_name.trim(),
        address_type: form.address_type.trim(),
        image_url: imageUrl,
        description: form.description.trim(),
        external_apply_url: form.external_apply_url.trim(),
        target_audience: form.target_audience.trim(),
        items_provided: form.items_provided.trim(),
        precautions: form.precautions.trim(),
        entry_fee: autoEntryFee,
        course_info_url: null,  // 더 이상 사용 안함 (멀티 테이블로 이동)
        course_file_name: null, // 더 이상 사용 안함 (멀티 테이블로 이동)
        capacity_total: Number(form.capacity_total || 0),
        status: form.status,
    }

    let savedEventId = Number(id)

    if (isEditMode) {
        const { data: updatedEvent, error } = await supabase
            .from('events')
            .update(payload)
            .eq('id', id)
            .select('id')
            .single()

        if (error) throw error
        savedEventId = updatedEvent.id
    } else {
        const { data: createdEvent, error } = await supabase
            .from('events')
            .insert([payload])
            .select('id')
            .single()

        if (error) throw error
        savedEventId = createdEvent.id
    }

    const normalizedFeeOptions = Array.isArray(form.fee_options)
        ? form.fee_options
            .map((item, index) => ({
                event_id: savedEventId,
                option_name: String(item?.option_name || '').trim(),
                price: Number(item?.price || 0),
                sort_order: index,
                is_active: true,
            }))
            .filter((item) => item.option_name.length > 0)
        : []

    const { error: deleteFeeOptionsError } = await supabase
        .from('event_fee_options')
        .delete()
        .eq('event_id', savedEventId)

    if (deleteFeeOptionsError) throw deleteFeeOptionsError

    if (normalizedFeeOptions.length > 0) {
        const { error: insertFeeOptionsError } = await supabase
            .from('event_fee_options')
            .insert(normalizedFeeOptions)

        if (insertFeeOptionsError) throw insertFeeOptionsError
    }

    if (Array.isArray(removedExistingCourseFileIds) && removedExistingCourseFileIds.length > 0) {
        const filesToDelete = Array.isArray(existingCourseFiles)
            ? existingCourseFiles.filter((item) => removedExistingCourseFileIds.includes(item.id))
            : []

        const pathsToDelete = filesToDelete
            .map((item) => item.storage_path)
            .filter(Boolean)

        if (pathsToDelete.length > 0) {
            await deleteStorageFilesIfExist('course-files', pathsToDelete)
        }

        const { error: deleteCourseFilesError } = await supabase
            .from('event_course_files')
            .delete()
            .in('id', removedExistingCourseFileIds)

        if (deleteCourseFilesError) throw deleteCourseFilesError
    }

    if (Array.isArray(courseFiles) && courseFiles.length > 0) {
        const uploadedFiles = await uploadFiles({
            bucketName: 'course-files',
            files: courseFiles,
            folder: `event-${savedEventId}`,
            fileNamePrefix: 'course',
        })

        const baseSortOrder = Array.isArray(existingCourseFiles)
            ? existingCourseFiles.length
            : 0

        const insertPayload = uploadedFiles.map((file, index) => ({
            event_id: savedEventId,
            file_name: file.originalFileName,
            file_url: file.publicUrl,
            storage_path: file.filePath,
            file_kind: String(courseFiles[index]?.type || '').startsWith('image/')
                ? 'IMAGE'
                : 'FILE',
            mime_type: courseFiles[index]?.type || null,
            sort_order: baseSortOrder + index,
        }))

        const { error: insertCourseFilesError } = await supabase
            .from('event_course_files')
            .insert(insertPayload)

        if (insertCourseFilesError) throw insertCourseFilesError
    }

    return savedEventId
}