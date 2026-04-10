function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file)
        const image = new Image()

        image.onload = () => {
            URL.revokeObjectURL(objectUrl)
            resolve(image)
        }

        image.onerror = () => {
            URL.revokeObjectURL(objectUrl)
            reject(new Error('이미지를 불러오지 못했습니다.'))
        }

        image.src = objectUrl
    })
}

function calculateResizeSize(width, height, maxWidth, maxHeight) {
    if (!width || !height) {
        return { width: maxWidth, height: maxHeight }
    }

    let nextWidth = width
    let nextHeight = height

    if (nextWidth > maxWidth) {
        const ratio = maxWidth / nextWidth
        nextWidth = maxWidth
        nextHeight = Math.round(nextHeight * ratio)
    }

    if (nextHeight > maxHeight) {
        const ratio = maxHeight / nextHeight
        nextHeight = maxHeight
        nextWidth = Math.round(nextWidth * ratio)
    }

    return {
        width: nextWidth,
        height: nextHeight,
    }
}

export async function resizeImageFile(file, config) {
    if (!file) return null

    if (!file.type.startsWith('image/')) {
        throw new Error('이미지 파일만 업로드할 수 있습니다.')
    }

    const image = await loadImageFromFile(file)

    const {
        maxWidth = 1280,
        maxHeight = 1280,
        quality = 0.85,
        outputType = 'image/jpeg',
    } = config || {}

    const resized = calculateResizeSize(
        image.width,
        image.height,
        maxWidth,
        maxHeight
    )

    const canvas = document.createElement('canvas')
    canvas.width = resized.width
    canvas.height = resized.height

    const ctx = canvas.getContext('2d')
    if (!ctx) {
        throw new Error('이미지 처리에 실패했습니다.')
    }

    ctx.drawImage(image, 0, 0, resized.width, resized.height)

    const blob = await new Promise((resolve) => {
        canvas.toBlob(
            (result) => resolve(result),
            outputType,
            quality
        )
    })

    if (!blob) {
        throw new Error('이미지 변환에 실패했습니다.')
    }

    const outputExt = outputType === 'image/png' ? 'png' : 'jpg'
    const baseName = file.name.replace(/\.[^.]+$/, '')

    return new File(
        [blob],
        `${baseName}.${outputExt}`,
        { type: outputType }
    )
}