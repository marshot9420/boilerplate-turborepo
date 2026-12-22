"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@repo/auth/server";
import { executeFormAction, type ActionResult } from "@repo/core/action";
import { CreateInquiryRequest, type InquiryReceipt } from "@repo/domain/inquiry/client";
import { createInquiryService } from "@repo/domain/inquiry/server";

import { URLS } from "@/constants";

export async function createInquiryAction(
  _previous: ActionResult<InquiryReceipt> | null,
  formData: FormData,
): Promise<ActionResult<InquiryReceipt>> {
  const session = await requireUser().catch(() => null);
  if (!session)
    return { ok: false, code: "AUTH_REQUIRED", message: "다시 로그인한 뒤 문의해 주세요." };

  const result = await executeFormAction({
    actionName: "inquiry.create",
    schema: CreateInquiryRequest,
    formData,
    handler: (input) => createInquiryService(session.user, input),
    successMessage: "문의를 접수했습니다.",
  });
  if (result.ok) {
    revalidatePath(URLS.CLIENT.INQUIRIES);
  }

  return result;
}
