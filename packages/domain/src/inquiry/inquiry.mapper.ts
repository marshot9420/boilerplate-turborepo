import type { Inquiry } from "@prisma/client";

import type { InquiryDetailResponse, InquiryResponse } from "./inquiry.dto";

type Summary = Pick<Inquiry, "id" | "title" | "createdAt" | "answeredAt">;

export function toInquiryResponse(item: Summary): InquiryResponse {
  return {
    id: item.id,
    title: item.title,
    createdAt: item.createdAt.toISOString(),
    answeredAt: item.answeredAt?.toISOString() ?? null,
  };
}

export function toInquiryDetailResponse(
  item: Summary & Pick<Inquiry, "message" | "answer">,
): InquiryDetailResponse {
  return { ...toInquiryResponse(item), message: item.message, answer: item.answer };
}
