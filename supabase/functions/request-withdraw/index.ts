import { corsHeaders } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/admin.ts";
import {
  getAuthedUserId,
  getProfileByUserId,
} from "../_shared/withdraw.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({
          ok: false,
          message: "POST 요청만 허용됩니다.",
        }),
        {
          status: 405,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const body = await req.json().catch(() => ({}));
    const keepReviews = Boolean(body?.keepReviews);

    const userId = await getAuthedUserId(req);
    const admin = createAdminClient();

    const profile = await getProfileByUserId(admin, userId);
    if (!profile) {
      throw new Error("회원 정보를 찾을 수 없습니다.");
    }

    if (profile.role === "ADMIN") {
      throw new Error("관리자 계정은 일반 탈퇴를 사용할 수 없습니다.");
    }

    if (profile.account_status === "WITHDRAW_PENDING") {
      return new Response(
        JSON.stringify({
          ok: false,
          code: "ALREADY_WITHDRAW_PENDING",
          message: "이미 탈퇴가 진행 중인 계정입니다.",
        }),
        {
          status: 409,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const { data: existingRequest, error: existingError } = await admin
      .from("user_withdraw_requests")
      .select("id, status")
      .eq("user_id", userId)
      .in("status", ["REQUESTED", "APPROVED", "PROCESSING"])
      .maybeSingle();

    if (existingError) throw existingError;

    if (existingRequest) {
      return new Response(
        JSON.stringify({
          ok: false,
          code: "ALREADY_WITHDRAW_PENDING",
          message: "이미 진행 중인 탈퇴 요청이 있습니다.",
        }),
        {
          status: 409,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const now = new Date();
    const deleteAfter = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const deleteAfterIso = deleteAfter.toISOString();

    const { data: insertedRequest, error: insertError } = await admin
      .from("user_withdraw_requests")
      .insert({
        user_id: userId,
        email_snapshot: profile.email,
        name_snapshot: profile.name,
        phone_number_snapshot: profile.phone_number,
        keep_reviews: keepReviews,
        requested_at: now.toISOString(),
        delete_after_at: deleteAfterIso,
        blocked_until_at: deleteAfterIso,
        status: "REQUESTED",
      })
      .select("id, delete_after_at, blocked_until_at, keep_reviews")
      .single();

    if (insertError) throw insertError;

    const { error: updateProfileError } = await admin
      .from("profiles")
      .update({
        account_status: "WITHDRAW_PENDING",
        updated_at: now.toISOString(),
      })
      .eq("id", userId);

    if (updateProfileError) throw updateProfileError;

    if (!keepReviews) {
      const { error: hideError } = await admin
        .from("event_reviews")
        .update({
          is_hidden: true,
          hidden_reason: "USER_WITHDRAW_REQUEST",
          hidden_at: now.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq("user_id", userId);

      if (hideError) throw hideError;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        code: "WITHDRAW_REQUESTED",
        message: "탈퇴 신청이 완료되었습니다.",
        request: insertedRequest,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        ok: false,
        message:
          error instanceof Error ? error.message : "탈퇴 신청 중 오류가 발생했습니다.",
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }
});