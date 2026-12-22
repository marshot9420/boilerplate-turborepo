import type { UserRole, UserStatus } from "@prisma/client";

import type { InquiryReadScope } from "@repo/database/inquiry";

export interface InquiryPermissionActor {
  id: string;
  role: UserRole;
  status: UserStatus;
}

export type InquiryArea = "mine" | "admin";

export function canCreateInquiry(actor: InquiryPermissionActor) {
  return actor.status === "ACTIVE" && Boolean(actor.id);
}

export function canAnswerInquiry(actor: InquiryPermissionActor) {
  return actor.role === "ADMIN" && canCreateInquiry(actor);
}

export function inquiryReadScope(
  actor: InquiryPermissionActor,
  area: InquiryArea,
): InquiryReadScope | null {
  if (!canCreateInquiry(actor)) return null;
  if (area === "mine") return { kind: "mine", authorId: actor.id };
  if (area === "admin" && canAnswerInquiry(actor)) return { kind: "all" };
  return null;
}
