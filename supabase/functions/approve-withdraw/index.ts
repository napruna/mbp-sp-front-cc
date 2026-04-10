import { corsHeaders } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/admin.ts";
import {
  finalizeWithdrawRequest,
  getAuthedUserId,
  requireAdmin,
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

    const adminUserId = await getAuthedUserId(req);
    const admin = createAdminClient();

    await requireAdmin(admin, adminUserId);

    const body = await req.json().catch(() => ({}));
    const requestId = Number(body?.requestId);

    if (!requestId || Number.isNaN(requestId)) {
      throw new Error("requestId가 올바르지 않습니다.");
    }

    const { error: approveError } = await admin
      .from("user_withdraw_requests")
      .update({
        status: "APPROVED",
        approved_at: new Date().toISOString(),
        approved_by: adminUserId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .in("status", ["REQUESTED", "FAILED"]);

    if (approveError) throw approveError;

    const result = await finalizeWithdrawRequest(admin, requestId);

    return new Response(
      JSON.stringify({
        ok: true,
        code: "WITHDRAW_APPROVED_AND_PROCESSED",
        message: "탈퇴 요청이 승인되어 즉시 삭제 처리되었습니다.",
        result,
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
          error instanceof Error ? error.message : "승인 삭제 처리 중 오류가 발생했습니다.",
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