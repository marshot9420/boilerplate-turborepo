import { z } from "zod";

import { requiredStringSchema } from "@repo/core/input";

import { INQUIRY } from "./inquiry.constant";

export const InquiryIdParam = z.object({ id: z.uuid("문의 번호가 올바르지 않습니다.") });

export const InquiryListQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  filter: z.enum(["all", "pending"]).default("all"),
});

export const CreateInquiryRequest = z.object({
  requestId: z.uuid("새 작성 화면을 열어 주세요."),
  title: requiredStringSchema("제목을 입력해 주세요.").max(
    INQUIRY.TITLE_MAX,
    "제목은 100자까지 입력할 수 있습니다.",
  ),
  message: requiredStringSchema("문의 내용을 입력해 주세요.").max(
    INQUIRY.MESSAGE_MAX,
    "문의 내용은 2,000자까지 입력할 수 있습니다.",
  ),
});

export const AnswerInquiryRequest = InquiryIdParam.extend({
  answer: requiredStringSchema("답변을 입력해 주세요.").max(
    INQUIRY.ANSWER_MAX,
    "답변은 4,000자까지 입력할 수 있습니다.",
  ),
});

export type InquiryListQueryInput = z.infer<typeof InquiryListQuery>;
export type CreateInquiryRequestInput = z.infer<typeof CreateInquiryRequest>;
export type AnswerInquiryRequestInput = z.infer<typeof AnswerInquiryRequest>;
