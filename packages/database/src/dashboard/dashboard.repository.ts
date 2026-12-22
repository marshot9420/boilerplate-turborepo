import { prisma } from "../client";
import { mapPrismaError } from "../errors";

export async function findDashboardRepository() {
  try {
    // 상태 변경 중에도 집계와 목록이 같은 시점의 데이터를 읽는다.
    const [activeUsers, published, hidden, pendingInquiries, recent] = await prisma.$transaction(
      [
        prisma.user.count({ where: { status: "ACTIVE", deletedAt: null } }),
        prisma.content.count({ where: { status: "PUBLISHED" } }),
        prisma.content.count({ where: { status: "HIDDEN" } }),
        prisma.inquiry.count({ where: { answeredAt: null } }),
        prisma.content.findMany({
          where: { status: { not: "DELETED" } },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
          select: { id: true, title: true, status: true, updatedAt: true },
        }),
      ],
      { isolationLevel: "RepeatableRead" },
    );

    return { activeUsers, published, hidden, pendingInquiries, recent };
  } catch (error) {
    throw mapPrismaError(error);
  }
}
