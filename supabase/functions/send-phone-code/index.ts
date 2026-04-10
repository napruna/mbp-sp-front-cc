import { createClient } from "npm:@supabase/supabase-js@2";

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  });
}

function normalizePhoneNumber(input: string) {
  const onlyDigits = (input || "").replace(/\D/g, "");

  if (onlyDigits.length < 10 || onlyDigits.length > 11) {
    throw new Error("올바른 휴대폰 번호를 입력해주세요.");
  }

  if (!onlyDigits.startsWith("01")) {
    throw new Error("휴대폰 번호 형식이 올바르지 않습니다.");
  }

  return onlyDigits;
}

function generateVerificationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function parseJwtPayload(jwt: string) {
  const parts = jwt.split(".");
  if (parts.length !== 3) {
    throw new Error("잘못된 토큰 형식입니다.");
  }

  const payload = parts[1];
  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const decoded = atob(padded);
  return JSON.parse(decoded);
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ALIGO_API_KEY = Deno.env.get("ALIGO_API_KEY")!;
const ALIGO_USER_ID = Deno.env.get("ALIGO_USER_ID")!;
const ALIGO_SENDER = Deno.env.get("ALIGO_SENDER")!;

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return jsonResponse({ ok: true });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return jsonResponse({ error: "인증이 필요합니다." }, 401);
    }

    const token = authHeader.replace("Bearer ", "").trim();

    let userId = "";

    try {
      const payload = parseJwtPayload(token);
      userId = payload?.sub || "";

      if (!userId) {
        return jsonResponse({ error: "사용자 정보를 확인할 수 없습니다." }, 401);
      }
    } catch (e) {
      console.error("JWT parse error:", e);
      return jsonResponse({ error: "토큰 해석에 실패했습니다." }, 401);
    }

    const body = await req.json();
    const phoneNumber = normalizePhoneNumber(body.phoneNumber ?? "");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 3 * 60 * 1000).toISOString();

    // 최근 30초 내 재발송 방지
    const thirtySecondsAgo = new Date(now.getTime() - 30 * 1000).toISOString();

    const { data: recentPending, error: recentPendingError } = await supabaseAdmin
      .from("phone_verification_requests")
      .select("id, requested_at")
      .eq("user_id", userId)
      .eq("status", "PENDING")
      .gte("requested_at", thirtySecondsAgo)
      .order("requested_at", { ascending: false });

    if (recentPendingError) {
      console.error("recentPendingError:", recentPendingError);
      return jsonResponse({ error: "기존 인증 요청 조회 중 오류가 발생했습니다." }, 500);
    }

    if ((recentPending?.length ?? 0) > 0) {
      return jsonResponse(
        { error: "너무 빠르게 재요청하셨습니다. 30초 후 다시 시도해주세요." },
        429
      );
    }

    // 최근 1시간 내 요청 횟수 제한
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();

    const { data: recentAll, error: recentAllError } = await supabaseAdmin
      .from("phone_verification_requests")
      .select("id, requested_at")
      .eq("user_id", userId)
      .gte("requested_at", oneHourAgo);

    if (recentAllError) {
      console.error("recentAllError:", recentAllError);
      return jsonResponse({ error: "발송 횟수 확인 중 오류가 발생했습니다." }, 500);
    }

    if ((recentAll?.length ?? 0) >= 5) {
      return jsonResponse(
        { error: "문자 발송 횟수가 너무 많습니다. 잠시 후 다시 시도해주세요." },
        429
      );
    }

    // 기존 PENDING 요청 취소
    const { error: cancelError } = await supabaseAdmin
      .from("phone_verification_requests")
      .update({
        status: "CANCELLED",
        updated_at: now.toISOString(),
      })
      .eq("user_id", userId)
      .eq("status", "PENDING");

    if (cancelError) {
      console.error("cancelError:", cancelError);
      return jsonResponse({ error: "기존 인증 요청 취소 중 오류가 발생했습니다." }, 500);
    }

    const code = generateVerificationCode();
    const smsMessage = `[서비스명] 휴대폰 인증번호는 [${code}] 입니다. 3분 이내 입력해주세요.`;

    const formData = new URLSearchParams();
    formData.append("key", ALIGO_API_KEY);
    formData.append("userid", ALIGO_USER_ID);
    formData.append("sender", ALIGO_SENDER);
    formData.append("receiver", phoneNumber);
//    formData.append("msg_type", "SMS");
    formData.append("testmode_yn", "Y");
    formData.append("msg", smsMessage);

    console.log("Aligo-key:", ALIGO_API_KEY);
    console.log("Aligo-userid:", ALIGO_USER_ID);
    console.log("Aligo-sender:", ALIGO_SENDER);        
    console.log("Aligo-ph-no:", phoneNumber);
    console.log("Aligo-msg:", smsMessage);

    const aligoResponse = await fetch("https://apis.aligo.in/send/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      },
      body: formData.toString(),
    });

    const aligoData = await aligoResponse.json();
    console.log("aligoData:", aligoData);

    const isSuccess =
      String(aligoData?.result_code ?? aligoData?.code ?? "") === "1" ||
      String(aligoData?.message ?? "").includes("성공") ||
      String(aligoData?.msg ?? "").includes("성공");

    if (!isSuccess) {
      return jsonResponse(
        {
          error: "문자 발송에 실패했습니다.",
          aligo: aligoData,
        },
        400
      );
    }

    const { error: insertError } = await supabaseAdmin
      .from("phone_verification_requests")
      .insert({
        user_id: userId,
        phone_number: phoneNumber,
        verification_code: code,
        status: "PENDING",
        requested_at: now.toISOString(),
        expires_at: expiresAt,
        updated_at: now.toISOString(),
      });

    if (insertError) {
      console.error("insertError:", insertError);
      return jsonResponse({ error: "인증 요청 저장 중 오류가 발생했습니다." }, 500);
    }

    return jsonResponse({
      success: true,
      message: "인증번호를 발송했습니다.",
      expiresAt,
      phoneNumber,
    });
  } catch (error) {
    console.error("send-phone-code unexpected error:", error);
    return jsonResponse(
      { error: error instanceof Error ? error.message : "서버 오류가 발생했습니다." },
      500
    );
  }
});