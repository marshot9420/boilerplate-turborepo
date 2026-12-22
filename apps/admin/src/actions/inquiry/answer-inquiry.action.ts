"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@repo/auth/server";
import { executeFormAction, type ActionResult } from "@repo/core/action";
import { AnswerInquiryRequest, type InquiryReceipt } from "@repo/domain/inquiry/client";
import { answerInquiryService } from "@repo/domain/inquiry/server";

import { URLS } from "@/constants";

export async function answerInquiryAction(
  _previous: ActionResult<InquiryReceipt> | null,
  formData: FormData,
): Promise<ActionResult<InquiryReceipt>> {
  const session = await requireAdmin().catch(() => null);
  if (!session) return { ok: false, code: "AUTH_REQUIRED", message: "관리자 로그인이 필요합니다." };

  const result = await executeFormAction({
    actionName: "inquiry.answer",
    schema: AnswerInquiryRequest,
    formData,
    handler: (input) => answerInquiryService(session.user, input),
    successMessage: "답변을 등록했습니다.",
  });
  if (result.ok) {
    revalidatePath(URLS.CLIENT.HOME);
    revalidatePath(URLS.CLIENT.INQUIRIES);
    revalidatePath(URLS.CLIENT.INQUIRY_DETAIL(result.data.id));
  }

  return result;
}
