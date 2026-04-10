import { supabase } from '../../lib/supabaseClient'
import { resizeImageFile } from '../../utils/imageResize'

export function extractStoragePath(value, bucketName) {
    if (!value) return null

    const publicPrefix = `/storage/v1/object/public/${bucketName}/`

    if (value.includes(publicPrefix)) {
        const parts = value.split(publicPrefix)
        return parts[1] || null
    }

    return value
}

export async function deleteStorageFileIfExists(bucketName, fileUrlOrPath) {
    const oldPath = extractStoragePath(fileUrlOrPath, bucketName)
    if (!oldPath) return

    const { error } = await supabase.storage
        .from(bucketName)
        .remove([oldPath])

    if (error) {
        console.warn('기존 파일 삭제 실패:', error.message)
    }
}

/* 함수 요약, 유의 사항
스토리지 key에 안전한 파일명으로 변환합니다.
한글/공백/특수문자를 제거하고, 영문/숫자/.-_만 남깁니다.
*/
export function sanitizeStorageFileName(fileName = 'file') {
    const normalized = String(fileName)
        .normalize('NFKD')
        .replace(/[^\x00-\x7F]/g, '')
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9._-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')

    return normalized || `file-${Date.now()}`
}

export function getPublicUrl(bucketName, filePath) {
    if (!filePath) return ''

    const { data } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath)

    return data?.publicUrl || ''
}

export async function uploadResizedImage({
    bucketName,
    file,
    folder = '',
    oldFileUrlOrPath = '',
    resizeConfig,
    fileNamePrefix = 'image',
}) {
    if (!file) return oldFileUrlOrPath || null

    const resizedFile = await resizeImageFile(file, resizeConfig)

    const fileExt = resizedFile.name.split('.').pop() || 'jpg'
    const fileName = `${fileNamePrefix}-${Date.now()}.${fileExt}`
    const filePath = folder ? `${folder}/${fileName}` : fileName

    const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, resizedFile)

    if (uploadError) throw uploadError

    const publicUrl = getPublicUrl(bucketName, filePath)

    await deleteStorageFileIfExists(bucketName, oldFileUrlOrPath)

    return publicUrl
}

export async function uploadFileWithReplace({
    bucketName,
    file,
    folder = '',
    oldFileUrlOrPath = '',
    fileNamePrefix = 'file',
}) {
    if (!file) {
        return {
            filePath: oldFileUrlOrPath || null,
            publicUrl: oldFileUrlOrPath || null,
            originalFileName: null,
        }
    }

    const safeName = sanitizeStorageFileName(file.name || 'file')
    const fileName = `${fileNamePrefix}-${Date.now()}-${safeName}`
    const filePath = folder ? `${folder}/${fileName}` : fileName

    const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file)

    if (uploadError) throw uploadError

    await deleteStorageFileIfExists(bucketName, oldFileUrlOrPath)

    return {
        filePath,
        publicUrl: getPublicUrl(bucketName, filePath),
        originalFileName: file.name,
    }
}

/* 함수 요약, 유의 사항
멀티 파일 업로드용 공통 함수입니다.
기존 파일을 자동 삭제하지 않습니다.
각 파일별 publicUrl / filePath / originalFileName 목록을 반환합니다.
*/
export async function uploadFiles({
    bucketName,
    files,
    folder = '',
    fileNamePrefix = 'file',
}) {
    if (!Array.isArray(files) || files.length === 0) {
        return []
    }

    const uploadedFiles = []

    for (const file of files) {
        if (!file) continue

        const safeName = sanitizeStorageFileName(file.name || 'file')
        const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        const fileName = `${fileNamePrefix}-${uniqueSuffix}-${safeName}`
        const filePath = folder ? `${folder}/${fileName}` : fileName

        const { error: uploadError } = await supabase.storage
            .from(bucketName)
            .upload(filePath, file)

        if (uploadError) throw uploadError

        uploadedFiles.push({
            filePath,
            publicUrl: getPublicUrl(bucketName, filePath),
            originalFileName: file.name,
        })
    }

    return uploadedFiles
}

/* 함수 요약, 유의 사항
여러 스토리지 파일을 한 번에 삭제합니다.
null / 빈 값은 자동으로 제외합니다.
*/
export async function deleteStorageFilesIfExist(bucketName, fileUrlOrPaths = []) {
    const paths = fileUrlOrPaths
        .map((value) => extractStoragePath(value, bucketName))
        .filter(Boolean)

    if (paths.length === 0) return

    const { error } = await supabase.storage
        .from(bucketName)
        .remove(paths)

    if (error) {
        console.warn('기존 파일 일괄 삭제 실패:', error.message)
    }
}