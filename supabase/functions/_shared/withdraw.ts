import { createAdminClient } from "./admin.ts";

type AdminClient = ReturnType<typeof createAdminClient>;

type WithdrawRequestRow = {
  id: number;
  user_id: string | null;
  email_snapshot: string;
  name_snapshot: string | null;
  phone_number_snapshot: string | null;
  keep_reviews: boolean;
  requested_at: string;
  delete_after_at: string;
  blocked_until_at: string;
  approved_at: string | null;
  approved_by: string | null;
  processed_at: string | null;
  status: "REQUESTED" | "APPROVED" | "PROCESSING" | "COMPLETED" | "FAILED";
  fail_reason: string | null;
};

type ProfileRow = {
  id: string;
  email: string;
  name: string;
  phone_number: string | null;
  role: string;
  account_status: string;
};

function nowIso() {
  return new Date().toISOString();
}

export function maskEmail(email: string | null | undefined) {
  if (!email) return null;
  const atIndex = email.indexOf("@");
  if (atIndex <= 0) return "***";
  if (atIndex <= 2) {
    return `***${email.slice(atIndex)}`;
  }
  return `${email.slice(0, 2)}***${email.slice(atIndex)}`;
}

export async function getProfileByUserId(admin: AdminClient, userId: string) {
  const { data, error } = await admin
    .from("profiles")
    .select("id, email, name, phone_number, role, account_status")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return (data as ProfileRow | null) ?? null;
}

export async function requireAdmin(admin: AdminClient, userId: string) {
  const profile = await getProfileByUserId(admin, userId);
  if (!profile || profile.role !== "ADMIN") {
    throw new Error("관리자만 실행할 수 있습니다.");
  }
  return profile;
}

export async function getAuthedUserId(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("인증 정보가 없습니다.");
  }

  const token = authHeader.replace("Bearer ", "");
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  const { createClient } = await import("npm:@supabase/supabase-js@2");
  const client = createClient(supabaseUrl, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const {
    data: { user },
    error,
  } = await client.auth.getUser();

  if (error) throw error;
  if (!user) throw new Error("로그인이 필요합니다.");

  return user.id;
}

async function listAllPathsInFolder(
  admin: AdminClient,
  bucket: string,
  folder: string,
) {
  const collected: string[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await admin.storage.from(bucket).list(folder, {
      limit: 100,
      offset,
    });

    if (error) throw error;
    if (!data || data.length === 0) break;

    for (const item of data) {
      if (!item.name) continue;
      collected.push(`${folder}/${item.name}`);
    }

    if (data.length < 100) break;
    offset += 100;
  }

  return collected;
}

async function removePathsIfExist(
  admin: AdminClient,
  bucket: string,
  paths: string[],
) {
  if (!paths.length) return;

  for (let i = 0; i < paths.length; i += 100) {
    const chunk = paths.slice(i, i + 100);
    const { error } = await admin.storage.from(bucket).remove(chunk);
    if (error) {
      throw error;
    }
  }
}

async function fillPaymentSnapshots(
  admin: AdminClient,
  userId: string,
  fallbackEmail: string | null,
  fallbackName: string | null,
  fallbackPhone: string | null,
) {
  const { data: paymentRows, error: paymentError } = await admin
    .from("payment_transactions")
    .select("id, application_id")
    .eq("user_id", userId);

  if (paymentError) throw paymentError;
  if (!paymentRows?.length) return;

  const applicationIds = [
    ...new Set(paymentRows.map((row) => row.application_id).filter(Boolean)),
  ] as number[];

  let applications: Array<{ id: number; event_id: number | null }> = [];
  if (applicationIds.length > 0) {
    const { data, error } = await admin
      .from("applications")
      .select("id, event_id")
      .in("id", applicationIds);
    if (error) throw error;
    applications = data ?? [];
  }

  const eventIds = [
    ...new Set(applications.map((row) => row.event_id).filter(Boolean)),
  ] as number[];

  let events: Array<{ id: number; event_name: string }> = [];
  if (eventIds.length > 0) {
    const { data, error } = await admin
      .from("events")
      .select("id, event_name")
      .in("id", eventIds);
    if (error) throw error;
    events = data ?? [];
  }

  const appMap = new Map<number, { id: number; event_id: number | null }>();
  for (const app of applications) {
    appMap.set(app.id, app);
  }

  const eventMap = new Map<number, { id: number; event_name: string }>();
  for (const event of events) {
    eventMap.set(event.id, event);
  }

  for (const row of paymentRows) {
    const app = row.application_id ? appMap.get(row.application_id) : undefined;
    const event = app?.event_id ? eventMap.get(app.event_id) : undefined;

    const { error } = await admin
      .from("payment_transactions")
      .update({
        event_id: app?.event_id ?? null,
        event_name_snapshot: event?.event_name ?? null,
        user_email_snapshot: fallbackEmail,
        user_name_snapshot: fallbackName,
        user_phone_snapshot: fallbackPhone,
        updated_at: nowIso(),
      })
      .eq("id", row.id);

    if (error) throw error;
  }
}

async function anonymizeReviews(
  admin: AdminClient,
  userId: string,
  maskedEmail: string | null,
) {
  const { error } = await admin
    .from("event_reviews")
    .update({
      user_id: null,
      is_author_deleted: true,
      author_name_snapshot: "탈퇴한 회원",
      author_email_masked: maskedEmail,
      updated_at: nowIso(),
    })
    .eq("user_id", userId);

  if (error) throw error;
}

async function hideAndDeleteReviews(admin: AdminClient, userId: string) {
  const { data: reviews, error: reviewError } = await admin
    .from("event_reviews")
    .select("id")
    .eq("user_id", userId);

  if (reviewError) throw reviewError;
  if (!reviews?.length) return;

  const reviewIds = reviews.map((row) => row.id);

  const { data: reviewImages, error: imageError } = await admin
    .from("event_review_images")
    .select("storage_path")
    .in("review_id", reviewIds);

  if (imageError) throw imageError;

  const reviewImagePaths = (reviewImages ?? [])
    .map((row) => row.storage_path)
    .filter(Boolean);

  if (reviewImagePaths.length > 0) {
    await removePathsIfExist(admin, "review-images", reviewImagePaths);
  }

  const { error: hideError } = await admin
    .from("event_reviews")
    .update({
      is_hidden: true,
      hidden_reason: "USER_WITHDRAW_DELETE",
      hidden_at: nowIso(),
      updated_at: nowIso(),
    })
    .eq("user_id", userId);

  if (hideError) throw hideError;

  const { error: deleteError } = await admin
    .from("event_reviews")
    .delete()
    .eq("user_id", userId);

  if (deleteError) throw deleteError;
}

async function removeAvatarFiles(admin: AdminClient, userId: string) {
  const avatarPaths = await listAllPathsInFolder(admin, "avatars", userId);
  if (avatarPaths.length > 0) {
    await removePathsIfExist(admin, "avatars", avatarPaths);
  }
}

async function cleanupDirectUserRowsBeforeDelete(
  admin: AdminClient,
  userId: string,
) {
  console.log("cleanupDirectUserRowsBeforeDelete start", { userId });

  const { error: reviewLikeError } = await admin
    .from("event_review_likes")
    .delete()
    .eq("user_id", userId);

  if (reviewLikeError) {
    throw new Error(`event_review_likes 삭제 실패: ${reviewLikeError.message}`);
  }

  const { error: phoneRequestError } = await admin
    .from("phone_verification_requests")
    .delete()
    .eq("user_id", userId);

  if (phoneRequestError) {
    throw new Error(
      `phone_verification_requests 삭제 실패: ${phoneRequestError.message}`,
    );
  }

  const { error: phoneVerificationError } = await admin
    .from("phone_verifications")
    .delete()
    .eq("user_id", userId);

  if (phoneVerificationError) {
    throw new Error(
      `phone_verifications 삭제 실패: ${phoneVerificationError.message}`,
    );
  }

  const { error: userInterestError } = await admin
    .from("user_interests")
    .delete()
    .eq("user_id", userId);

  if (userInterestError) {
    throw new Error(`user_interests 삭제 실패: ${userInterestError.message}`);
  }

  const { error: userDistanceError } = await admin
    .from("user_distances")
    .delete()
    .eq("user_id", userId);

  if (userDistanceError) {
    throw new Error(`user_distances 삭제 실패: ${userDistanceError.message}`);
  }

  const { error: paymentUserNullError } = await admin
    .from("payment_transactions")
    .update({
      user_id: null,
      updated_at: nowIso(),
    })
    .eq("user_id", userId);

  if (paymentUserNullError) {
    throw new Error(
      `payment_transactions user_id null 처리 실패: ${paymentUserNullError.message}`,
    );
  }

  const { error: applicationDeleteError } = await admin
    .from("applications")
    .delete()
    .eq("user_id", userId);

  if (applicationDeleteError) {
    throw new Error(`applications 삭제 실패: ${applicationDeleteError.message}`);
  }

  const { error: withdrawRequestNullError } = await admin
    .from("user_withdraw_requests")
    .update({
      user_id: null,
      updated_at: nowIso(),
    })
    .eq("user_id", userId);

  if (withdrawRequestNullError) {
    throw new Error(
      `user_withdraw_requests user_id null 처리 실패: ${withdrawRequestNullError.message}`,
    );
  }

  const { error: profileDeleteError } = await admin
    .from("profiles")
    .delete()
    .eq("id", userId);

  if (profileDeleteError) {
    throw new Error(`profiles 삭제 실패: ${profileDeleteError.message}`);
  }

  console.log("cleanupDirectUserRowsBeforeDelete done", { userId });
}

export async function finalizeWithdrawRequest(
  admin: AdminClient,
  requestId: number,
) {
  const { data: requestRow, error: requestError } = await admin
    .from("user_withdraw_requests")
    .select("*")
    .eq("id", requestId)
    .single();

  if (requestError) throw requestError;

  const request = requestRow as WithdrawRequestRow;

  if (request.status === "COMPLETED") {
    return {
      ok: true,
      code: "ALREADY_COMPLETED",
      message: "이미 처리된 탈퇴 요청입니다.",
    };
  }

  if (request.status === "PROCESSING") {
    throw new Error("이미 처리 중인 요청입니다.");
  }

  const { error: processingError } = await admin
    .from("user_withdraw_requests")
    .update({
      status: "PROCESSING",
      fail_reason: null,
      updated_at: nowIso(),
    })
    .eq("id", request.id);

  if (processingError) throw processingError;

  try {
    if (!request.user_id) {
      const { error } = await admin
        .from("user_withdraw_requests")
        .update({
          status: "COMPLETED",
          processed_at: nowIso(),
          updated_at: nowIso(),
        })
        .eq("id", request.id);

      if (error) throw error;

      return {
        ok: true,
        code: "COMPLETED_WITHOUT_USER",
        message: "대상 계정이 이미 삭제되어 이력만 완료 처리했습니다.",
      };
    }

    const profile = await getProfileByUserId(admin, request.user_id);

    const email = profile?.email ?? request.email_snapshot ?? null;
    const name = profile?.name ?? request.name_snapshot ?? null;
    const phone = profile?.phone_number ?? request.phone_number_snapshot ?? null;

    await fillPaymentSnapshots(admin, request.user_id, email, name, phone);

    if (request.keep_reviews) {
      await anonymizeReviews(admin, request.user_id, maskEmail(email));
    } else {
      await hideAndDeleteReviews(admin, request.user_id);
    }

    await removeAvatarFiles(admin, request.user_id);

    await cleanupDirectUserRowsBeforeDelete(admin, request.user_id);

    console.log("finalizeWithdrawRequest before deleteUser", {
      requestId: request.id,
      userId: request.user_id,
      keepReviews: request.keep_reviews,
      email,
      name,
    });

    const { data: deleteUserData, error: authDeleteError } =
      await admin.auth.admin.deleteUser(request.user_id);

    if (authDeleteError) {
      console.error("finalizeWithdrawRequest deleteUser error", {
        requestId: request.id,
        userId: request.user_id,
        message: authDeleteError.message ?? null,
        name: authDeleteError.name ?? null,
        status: authDeleteError.status ?? null,
        code: authDeleteError.code ?? null,
      });

      throw authDeleteError;
    }

    console.log("finalizeWithdrawRequest after deleteUser", {
      requestId: request.id,
      userId: request.user_id,
      deleteUserData,
    });

    const { error: completeError } = await admin
      .from("user_withdraw_requests")
      .update({
        status: "COMPLETED",
        processed_at: nowIso(),
        updated_at: nowIso(),
      })
      .eq("id", request.id);

    if (completeError) throw completeError;

    return {
      ok: true,
      code: "COMPLETED",
      message: "탈퇴 삭제가 완료되었습니다.",
    };
  } catch (error) {
    const failMessage =
      error instanceof Error ? error.message : "탈퇴 처리 중 오류가 발생했습니다.";

    console.error("finalizeWithdrawRequest catch error", {
      requestId: request.id,
      userId: request.user_id,
      failMessage,
      stack: error instanceof Error ? error.stack : null,
    });

    await admin
      .from("user_withdraw_requests")
      .update({
        status: "FAILED",
        fail_reason: failMessage,
        updated_at: nowIso(),
      })
      .eq("id", request.id);

    throw error;
  }
}