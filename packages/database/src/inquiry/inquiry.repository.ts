import type { Inquiry, Prisma } from "@prisma/client";

import { prisma } from "../client";
import { mapPrismaError } from "../errors";

export type InquiryReadScope = { kind: "all" } | { kind: "mine"; authorId: string };

const summary = {
  id: true,
  title: true,
  createdAt: true,
  answeredAt: true,
} satisfies Prisma.InquirySelect;

function authorFilter(scope: InquiryReadScope) {
  if (scope.kind === "all") return {};
  if (!scope.authorId) throw new Error("Missing inquiry author.");
  return { authorId: scope.authorId };
}

export async function findInquiriesRepository(
  scope: InquiryReadScope,
  options: { pending: boolean; skip: number; take: number },
) {
  try {
    const where: Prisma.InquiryWhereInput = {
      ...authorFilter(scope),
      ...(options.pending ? { answeredAt: null } : {}),
    };
    const [items, totalCount] = await prisma.$transaction(
      [
        prisma.inquiry.findMany({
          where,
          select: summary,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: options.skip,
          take: options.take,
        }),
        prisma.inquiry.count({ where }),
      ],
      { isolationLevel: "RepeatableRead" },
    );
    return { items, totalCount };
  } catch (error) {
    throw mapPrismaError(error);
  }
}

export async function findInquiryByIdRepository(id: string, scope: InquiryReadScope) {
  try {
    return await prisma.inquiry.findUnique({
      where: { id, ...authorFilter(scope) },
      select: { ...summary, message: true, answer: true },
    });
  } catch (error) {
    throw mapPrismaError(error);
  }
}

export async function findOrCreateInquiryRepository(
  data: Pick<Inquiry, "requestId" | "authorId" | "title" | "message">,
) {
  try {
    // 같은 작성자의 재전송은 먼저 저장한 본문을 변경하지 않는다.
    const { authorId, requestId } = data;
    const [, saved] = await prisma.$transaction(
      [
        prisma.inquiry.createMany({ data: [data], skipDuplicates: true }),
        prisma.inquiry.findUniqueOrThrow({
          where: { authorId_requestId: { authorId, requestId } },
          select: { id: true, title: true, message: true },
        }),
      ],
      { isolationLevel: "ReadCommitted" },
    );
    return saved;
  } catch (error) {
    throw mapPrismaError(error);
  }
}

export async function answerInquiryRepository(id: string, responderId: string, answer: string) {
  try {
    const { count } = await prisma.inquiry.updateMany({
      where: { id, answeredAt: null },
      data: { answer, responderId, answeredAt: new Date() },
    });
    return count === 1;
  } catch (error) {
    throw mapPrismaError(error);
  }
}
