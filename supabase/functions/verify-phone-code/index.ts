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

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SB_PUBLISHABLE_KEY = Deno.env.get("SB_PUBLISHABLE_KEY")!;

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const supabaseAuth = createClient(SUPABASE_URL, SB_PUBLISHABLE_KEY);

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

    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);

    if (claimsError || !claimsData?.claims?.sub) {
      console.error("claimsError:", claimsError);
      return jsonResponse({ error: "유효하지 않은 로그인 토큰입니다." }, 401);
    }

    const userId = claimsData.claims.sub as string;

    const body = await req.json();
    const phoneNumber = normalizePhoneNumber(body.phoneNumber ?? "");
    const code = String(body.code ?? "").trim();

    if (!/^\d{6}$/.test(code)) {
      return jsonResponse({ error: "인증번호 6자리를 입력해주세요." }, 400);
    }

    const { data: requestRow, error: requestError } = await supabaseAdmin
      .from("phone_verification_requests")
      .select("*")
      .eq("user_id", userId)
      .eq("phone_number", phoneNumber)
      .eq("status", "PENDING")
      .order("requested_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (requestError) {
      console.error("requestError:", requestError);
      return jsonResponse({ error: "인증 요청 조회 중 오류가 발생했습니다." }, 500);
    }

    if (!requestRow) {
      return jsonResponse({ error: "유효한 인증 요청이 없습니다. 다시 발송해주세요." }, 400);
    }

    const now = new Date();

    if (new Date(requestRow.expires_at).getTime() < now.getTime()) {
      await supabaseAdmin
        .from("phone_verification_requests")
        .update({
          status: "EXPIRED",
          updated_at: now.toISOString(),
        })
        .eq("id", requestRow.id);

      return jsonResponse({ error: "인증번호가 만료되었습니다. 다시 발송해주세요." }, 400);
    }

    if (requestRow.verification_code !== code) {
      return jsonResponse({ error: "인증번호가 올바르지 않습니다." }, 400);
    }

    const verifiedAt = now.toISOString();

    const { error: verifyError } = await supabaseAdmin
      .from("phone_verification_requests")
      .update({
        status: "VERIFIED",
        verified_at: verifiedAt,
        updated_at: verifiedAt,
      })
      .eq("id", requestRow.id);

    if (verifyError) {
      console.error("verifyError:", verifyError);
      return jsonResponse({ error: "인증 상태 반영 중 오류가 발생했습니다." }, 500);
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({
        phone_number: phoneNumber,
        phone_verified: true,
        phone_verified_at: verifiedAt,
      })
      .eq("id", userId);

    if (profileError) {
      console.error("profileError:", profileError);
      return jsonResponse({ error: "프로필 업데이트 중 오류가 발생했습니다." }, 500);
    }

    return jsonResponse({
      success: true,
      message: "휴대폰 인증이 완료되었습니다.",
      phoneNumber,
    });
  } catch (error) {
    console.error("verify-phone-code unexpected error:", error);
    return jsonResponse(
      { error: error instanceof Error ? error.message : "서버 오류가 발생했습니다." },
      500
    );
  }
});