import { randomUUID } from "node:crypto";

import { expect, test } from "./fixtures";

test("다른 회원과 공개 화면에는 문의 제목과 본문이 전송되지 않는다", async ({
  page,
  otherUserPage,
  database,
  actor,
}) => {
  const title = "비공개 문의 " + randomUUID();
  const message = "내 문의 내용 " + randomUUID();
  const { id } = await database.inquiry.create({
    data: { authorId: actor.id, requestId: randomUUID(), title, message },
  });
  const path = "/inquiries/" + id;

  await page.goto("/inquiries");
  await page.getByRole("link").filter({ hasText: title }).click();
  await expect(page.getByText(message, { exact: true })).toBeVisible();

  for (const location of ["/", "/contents", "/inquiries", path]) {
    const response = await otherUserPage.goto(location);
    expect(response?.status()).toBe(location === path ? 404 : 200);
    const html = await response!.text();
    expect(html).not.toContain(title);
    expect(html).not.toContain(message);
  }
});

test("본인 문의만 페이지를 나누고 상세에서 목록으로 돌아온다", async ({
  page,
  actor,
  database,
}) => {
  await database.inquiry.createMany({
    data: Array.from({ length: 11 }, (_, index) => ({
      title: "문의 " + index,
      message: "본문",
      authorId: actor.id,
      requestId: randomUUID(),
      createdAt: new Date(2025, 0, index + 1),
    })),
  });
  await page.goto("/inquiries?filter=pending");
  await page.getByRole("link", { name: "다음" }).click();
  await expect(page).toHaveURL(/page=2&filter=pending/);
  await page.getByRole("link").filter({ hasText: "문의 0" }).click();
  await page.getByRole("link", { name: "문의 목록으로" }).click();
  await expect(page).toHaveURL(/page=2&filter=pending/);
  await expect(page.getByText("문의 0", { exact: true })).toBeVisible();
});
