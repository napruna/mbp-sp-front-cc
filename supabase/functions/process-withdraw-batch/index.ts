import { corsHeaders } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/admin.ts";
import { finalizeWithdrawRequest } from "../_shared/withdraw.ts";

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

    const batchSecret = Deno.env.get("WITHDRAW_BATCH_SECRET");
    if (!batchSecret) {
      throw new Error("WITHDRAW_BATCH_SECRET 환경변수가 없습니다.");
    }

    const headerSecret = req.headers.get("x-withdraw-batch-secret");
    if (headerSecret !== batchSecret) {
      return new Response(
        JSON.stringify({
          ok: false,
          message: "배치 실행 권한이 없습니다.",
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const admin = createAdminClient();
    const now = new Date().toISOString();

    const { data: targetRows, error: targetError } = await admin
      .from("user_withdraw_requests")
      .select("id")
      .eq("status", "REQUESTED")
      .lte("delete_after_at", now)
      .order("delete_after_at", { ascending: true })
      .limit(20);

    if (targetError) throw targetError;

    const processed: Array<{ requestId: number; ok: boolean; message: string }> = [];

    for (const row of targetRows ?? []) {
      try {
        const result = await finalizeWithdrawRequest(admin, row.id);
        processed.push({
          requestId: row.id,
          ok: true,
          message: result.message,
        });
      } catch (error) {
        processed.push({
          requestId: row.id,
          ok: false,
          message:
            error instanceof Error ? error.message : "배치 처리 실패",
        });
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        code: "BATCH_DONE",
        message: "배치 처리가 완료되었습니다.",
        processedCount: processed.length,
        processed,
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
          error instanceof Error ? error.message : "배치 처리 중 오류가 발생했습니다.",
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