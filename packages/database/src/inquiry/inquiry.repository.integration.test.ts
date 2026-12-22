import { randomUUID } from "node:crypto";

import { afterAll, afterEach, describe, expect, it } from "vitest";

import { prisma } from "../client";
import {
  answerInquiryRepository,
  findInquiriesRepository,
  findInquiryByIdRepository,
  findOrCreateInquiryRepository,
} from "./inquiry.repository";

const users: string[] = [];

async function actor(role: "USER" | "ADMIN" = "USER") {
  const id = randomUUID();
  await prisma.user.create({ data: { id, nickname: id, email: id + "@example.invalid", role } });
  users.push(id);
  return id;
}

const inquiry = { title: "접근 권한", message: "비공개 문의 내용" };

afterEach(async () => {
  await prisma.user.deleteMany({ where: { id: { in: users } } });
  users.length = 0;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("1대1 문의 저장과 조회", () => {
  it("동시 재전송은 하나만 저장하고 다른 작성자의 같은 키와 구분한다", async () => {
    const authorId = await actor();
    const otherId = await actor();
    const data = { ...inquiry, requestId: randomUUID(), authorId };
    const [first, second] = await Promise.all([
      findOrCreateInquiryRepository(data),
      findOrCreateInquiryRepository(data),
    ]);
    const retried = await findOrCreateInquiryRepository({ ...data, title: "변조된 재전송" });
    const other = await findOrCreateInquiryRepository({ ...data, authorId: otherId });
    expect(second).toEqual(first);
    expect(retried).toEqual(first);
    expect(other.id).not.toBe(first.id);

    const scope = { kind: "mine", authorId } as const;
    const list = await findInquiriesRepository(scope, { pending: false, take: 10, skip: 0 });
    expect(list.totalCount).toBe(1);
    expect(list.items).toEqual([
      { id: first.id, title: inquiry.title, createdAt: expect.any(Date), answeredAt: null },
    ]);
    expect(await findInquiryByIdRepository(other.id, scope)).toBeNull();
    expect(await findInquiryByIdRepository(first.id, scope)).toMatchObject(inquiry);
    expect(await findInquiryByIdRepository(other.id, { kind: "all" })).toMatchObject(inquiry);
  });

  it("두 관리자가 동시에 보낸 답변 중 하나만 저장하고 대기 목록에서 제외한다", async () => {
    const authorId = await actor();
    const first = await actor("ADMIN");
    const second = await actor("ADMIN");
    const { id } = await findOrCreateInquiryRepository({
      ...inquiry,
      requestId: randomUUID(),
      authorId,
    });
    const results = await Promise.all([
      answerInquiryRepository(id, first, "하나"),
      answerInquiryRepository(id, second, "둘"),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await answerInquiryRepository(id, first, "덮어쓰기")).toBe(false);
    const row = await prisma.inquiry.findUniqueOrThrow({ where: { id } });
    expect(row).toMatchObject({
      answer: results[0] ? "하나" : "둘",
      responderId: results[0] ? first : second,
      answeredAt: expect.any(Date),
    });
    const scope = { kind: "mine", authorId } as const;
    expect(await findInquiriesRepository(scope, { pending: true, take: 10, skip: 0 })).toEqual({
      items: [],
      totalCount: 0,
    });
    const detail = await findInquiryByIdRepository(id, scope);
    expect(detail?.answer).toBe(row.answer);
    expect(detail).not.toHaveProperty("responderId");
    expect(detail).not.toHaveProperty("requestId");
  });
});
