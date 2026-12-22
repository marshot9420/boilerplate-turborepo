import type { AppError } from "@repo/core/errors";
import { buildPagination, buildPaginationMeta } from "@repo/core/pagination";
import { failure, success, type Result } from "@repo/core/result";
import {
  answerInquiryRepository,
  findInquiriesRepository,
  findInquiryByIdRepository,
  findOrCreateInquiryRepository,
} from "@repo/database/inquiry";

import { INQUIRY } from "./inquiry.constant";
import type { InquiryDetailResponse, InquiryListResponse, InquiryReceipt } from "./inquiry.dto";
import { INQUIRY_ERRORS } from "./inquiry.error";
import { toInquiryDetailResponse, toInquiryResponse } from "./inquiry.mapper";
import {
  canAnswerInquiry,
  canCreateInquiry,
  inquiryReadScope,
  type InquiryArea,
  type InquiryPermissionActor,
} from "./inquiry.permission";
import type {
  CreateInquiryRequestInput,
  AnswerInquiryRequestInput,
  InquiryListQueryInput,
} from "./inquiry.schema";

export async function getInquiriesService(
  actor: InquiryPermissionActor,
  area: InquiryArea,
  query: InquiryListQueryInput,
): Promise<Result<InquiryListResponse, AppError>> {
  const scope = inquiryReadScope(actor, area);
  if (!scope) return failure(INQUIRY_ERRORS.forbidden);
  const { page, limit, skip, take } = buildPagination({
    page: query.page,
    limit: INQUIRY.PAGE_SIZE,
  });
  try {
    const { items, totalCount } = await findInquiriesRepository(scope, {
      skip,
      take,
      pending: query.filter === "pending",
    });
    return success({
      items: items.map(toInquiryResponse),
      meta: buildPaginationMeta({ page, limit, totalCount }),
    });
  } catch {
    return failure(INQUIRY_ERRORS.unavailable);
  }
}

export async function getInquiryByIdService(
  actor: InquiryPermissionActor,
  area: InquiryArea,
  id: string,
): Promise<Result<InquiryDetailResponse, AppError>> {
  const scope = inquiryReadScope(actor, area);
  if (!scope) return failure(INQUIRY_ERRORS.forbidden);
  try {
    const inquiry = await findInquiryByIdRepository(id, scope);
    if (!inquiry) return failure(INQUIRY_ERRORS.notFound);
    return success(toInquiryDetailResponse(inquiry));
  } catch {
    return failure(INQUIRY_ERRORS.unavailable);
  }
}

export async function createInquiryService(
  actor: InquiryPermissionActor,
  { requestId, title, message }: CreateInquiryRequestInput,
): Promise<Result<InquiryReceipt, AppError>> {
  if (!canCreateInquiry(actor)) return failure(INQUIRY_ERRORS.forbidden);
  try {
    const saved = await findOrCreateInquiryRepository({
      authorId: actor.id,
      requestId,
      title,
      message,
    });
    if (title !== saved.title || message !== saved.message)
      return failure(INQUIRY_ERRORS.duplicate);
    return success({ id: saved.id });
  } catch {
    return failure(INQUIRY_ERRORS.unavailable);
  }
}

export async function answerInquiryService(
  actor: InquiryPermissionActor,
  { id, answer }: AnswerInquiryRequestInput,
): Promise<Result<InquiryReceipt, AppError>> {
  if (!canAnswerInquiry(actor)) return failure(INQUIRY_ERRORS.forbidden);
  try {
    const saved = await answerInquiryRepository(id, actor.id, answer);
    if (!saved) return failure(INQUIRY_ERRORS.conflict);
    return success({ id });
  } catch {
    return failure(INQUIRY_ERRORS.unavailable);
  }
}
