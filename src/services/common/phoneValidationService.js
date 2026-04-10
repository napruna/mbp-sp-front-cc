/**
 * 전화번호 문자열 전처리/검증 전용 파일
 *
 * 이 파일은 서버 통신(fetch)을 하지 않습니다.
 * 오직 입력값을 정리하고 검증하는 "순수 함수"만 둡니다.
 *
 * 사용 예:
 * - input 입력 시 하이픈 자동 포맷
 * - 신청 전 휴대폰 번호 형식 검사
 * - 인증 전 숫자만 남긴 표준 형태 생성
 */

/**
 * 숫자만 남깁니다.
 * 예) "010-1234-5678" -> "01012345678"
 */
export function normalizeKoreanMobilePhone(value = '') {
    return String(value).replace(/[^0-9]/g, '')
}

/**
 * 한국 휴대폰 번호 형태로 하이픈을 붙입니다.
 * 예) "01012345678" -> "010-1234-5678"
 */
export function formatKoreanMobilePhone(value = '') {
    const numbers = normalizeKoreanMobilePhone(value)

    if (numbers.length <= 3) return numbers
    if (numbers.length <= 7) {
        return `${numbers.slice(0, 3)}-${numbers.slice(3)}`
    }
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`
}

/**
 * 한국 휴대폰 번호 유효성 검사
 * - 010, 011, 016, 017, 018, 019 형태 허용
 * - 숫자만 기준으로 검사
 */
export function isValidKoreanMobilePhone(value = '') {
    const numbers = normalizeKoreanMobilePhone(value)
    return /^01[016789]\d{7,8}$/.test(numbers)
}