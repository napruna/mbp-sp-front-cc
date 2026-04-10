import { supabase } from "../../lib/supabaseClient";

/**
 * 내 신청 여부 조회
 */
export async function getMyApplication(eventId) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) return null;

    const { data, error } = await supabase
        .from("applications")
        .select("id, status, created_at, amount, order_id, fee_option_id, fee_option_name")
        .eq("event_id", eventId)
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) throw error;

    return data;
}

/**
 * 무료/유료 공통 신청 생성 RPC
 * - 무료면 APPLIED
 * - 유료면 PENDING_PAYMENT
 */
export async function applyToEvent(eventId, feeOptionId = null) {
    const { data, error } = await supabase.rpc("apply_event_with_option", {
        p_event_id: eventId,
        p_fee_option_id: feeOptionId,
    });

    if (error) throw error;

    return data;
}

/* 함수 요약, 유의 사항
   - 결제 대기(PENDING_PAYMENT) 상태의 기존 신청건 옵션/금액을 수정합니다.
   - 옵션 변경 시 order_id를 서버에서 null로 비우므로, 이후 preparePaymentOrder를 다시 호출해야 합니다.
*/
export async function updatePendingApplicationOption(applicationId, feeOptionId) {
    const { data, error } = await supabase.rpc('update_pending_application_option', {
        p_application_id: applicationId,
        p_fee_option_id: feeOptionId,
    })

    if (error) throw error

    return data
}

/**
 * 이벤트 상세 조회
 */
export async function getEventDetail(eventId) {
    const { data, error } = await supabase
        .from("events")
        .select(`
      id,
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
      course_info_url,
      course_file_name,
      capacity_total,
      capacity_current,
      status,
      created_at
    `)
        .eq("id", eventId)
        .single();

    if (error) throw error;

    return {
        ...data,
        event_fee_options: Array.isArray(data?.event_fee_options)
            ? data.event_fee_options
                .filter((item) => item?.is_active !== false)
                .sort((a, b) => (a?.sort_order || 0) - (b?.sort_order || 0))
            : [],
    };
}

/**
 * 내 프로필 조회
 */
export async function getMyProfile() {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) return null;

    const { data, error } = await supabase
        .from("profiles")
        .select(`
      id,
      email,
      name,
      phone_number,
      phone_verified,
      phone_verified_at
    `)
        .eq("id", user.id)
        .single();

    if (error) throw error;

    return data;
}

/**
 * 전화번호 업데이트
 * 지금 단계에서는 임시 저장만 합니다.
 * 다음 단계에서 문자 인증 성공 후 update 하도록 바꿀 예정입니다.
 */
export async function updateMyPhoneNumber(phoneNumber) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("로그인이 필요합니다.");

    const { data, error } = await supabase
        .from("profiles")
        .update({
            phone_number: phoneNumber,
            updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select()
        .single();

    if (error) throw error;

    return data;
}

export async function preparePaymentOrder(applicationId) {
    const { data, error } = await supabase.rpc('prepare_payment_order', {
        p_application_id: applicationId,
    });

    if (error) throw error;

    return data;
}

export async function confirmEventPayment({
    paymentKey,
    orderId,
    amount,
}) {
    if (!paymentKey || !orderId || !amount) {
        throw new Error('결제 승인에 필요한 파라미터가 없습니다.')
    }

    const { data, error } = await supabase.functions.invoke(
        'confirm-event-payment',
        {
            body: {
                paymentKey,
                orderId,
                amount: Number(amount),
            },
        }
    )

    if (error) {
        if (error?.context) {
            try {
                const errorText = await error.context.text()

                if (errorText) {
                    const parsed = JSON.parse(errorText)
                    throw new Error(parsed?.message || '결제 승인 처리 실패')
                }
            } catch (parseError) {
                throw new Error(error.message || '결제 승인 처리 실패')
            }
        }

        throw error
    }

    if (!data?.ok) {
        throw new Error(data?.message || '결제 승인 처리 실패')
    }

    return data
}

export async function getEventApplyPageData(eventId) {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError

    if (!user) {
        return {
            requiresLogin: true,
            event: null,
            profile: null,
            myApplication: null,
        }
    }

    const [event, profile, myApplication] = await Promise.all([
        getEventDetail(eventId),
        getMyProfile(),
        getMyApplication(eventId),
    ])

    return {
        requiresLogin: false,
        event,
        profile,
        myApplication,
    }
}

export async function getEventDetailPageData(eventId) {
    const event = await getEventDetail(eventId)

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError) throw userError

    if (!user) {
        return {
            event,
            myApplication: null,
        }
    }

    const myApplication = await getMyApplication(eventId)

    return {
        event,
        myApplication,
    }
}

export async function getCurrentUserOrNull() {
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser()

    if (error) throw error
    return user || null
}

function extractStoragePath(value, bucketName) {
    if (!value) return null

    const publicPrefix = `/storage/v1/object/public/${bucketName}/`

    if (value.includes(publicPrefix)) {
        const parts = value.split(publicPrefix)
        return parts[1] || null
    }

    return value
}

export function getCourseFileDownloadUrl(courseInfoUrl) {
    if (!courseInfoUrl) return ''

    const path = extractStoragePath(courseInfoUrl, 'course-files')
    if (!path) return ''

    const { data } = supabase.storage.from('course-files').getPublicUrl(path)
    return data?.publicUrl || ''
}

