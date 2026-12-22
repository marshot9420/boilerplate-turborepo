import type { AppError } from "@repo/core/errors";

export const INQUIRY_ERRORS = {
  forbidden: { code: "INQUIRY_FORBIDDEN", message: "문의에 접근할 권한이 없습니다." },
  notFound: { code: "INQUIRY_NOT_FOUND", message: "문의를 찾을 수 없습니다." },
  duplicate: {
    code: "INQUIRY_DUPLICATE",
    message: "이미 접수된 문의입니다. 목록에서 확인한 뒤 새 문의를 작성해 주세요.",
  },
  conflict: {
    code: "INQUIRY_CONFLICT",
    message: "이미 답변했거나 찾을 수 없는 문의입니다. 최신 내용을 확인해 주세요.",
  },
  unavailable: {
    code: "INQUIRY_UNAVAILABLE",
    message: "문의를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  },
} as const satisfies Record<string, AppError>;
