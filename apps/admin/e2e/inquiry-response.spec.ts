import { randomUUID } from "node:crypto";

import { expect, test } from "./fixtures";

test("회원 접수 후 관리자만 한 번 답변하고 회원은 결과를 확인한다", async ({
  readerPage,
  page,
  userPage,
}) => {
  const title = "접수 내역 " + randomUUID();
  const message = "문의 사항입니다.";
  const answer = "운영자가 등록한 답변입니다.";
  await readerPage.goto("/");
  await readerPage.getByRole("link", { name: "1:1 문의", exact: true }).click();
  await readerPage.getByRole("link", { name: "문의하기" }).click();
  await readerPage.getByLabel("문의 내용", { exact: true }).fill(message);
  await readerPage.getByRole("button", { name: "문의 등록" }).click();
  await expect(readerPage.getByLabel("제목", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(readerPage.getByLabel("문의 내용", { exact: true })).toHaveValue(message);
  await readerPage.getByLabel("제목", { exact: true }).fill(title);
  await readerPage.getByRole("button", { name: "문의 등록" }).click();
  await expect(readerPage.getByRole("heading", { name: title })).toBeVisible();
  const path = new URL(readerPage.url()).pathname;

  await userPage.goto(path);
  await expect(userPage).toHaveURL(/\/login\?error=forbidden/);
  await expect(userPage.locator("body")).not.toContainText(title);

  await page.goto("/");
  await page.getByRole("link", { name: /답변 대기 [1-9]/ }).click();
  await page.getByRole("link").filter({ hasText: title }).click();
  await expect(page.getByText(message, { exact: true })).toBeVisible();

  const stalePage = await page.context().newPage();
  await stalePage.goto(path);
  await stalePage.getByLabel("운영자 답변").fill("뒤늦은 답변");
  await page.getByLabel("운영자 답변").fill(answer);
  await page.getByRole("button", { name: "답변 등록" }).click();
  await page.getByRole("button", { name: "등록하기" }).click();
  await expect(page.getByText(answer, { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "답변 등록" })).toHaveCount(0);

  await stalePage.getByRole("button", { name: "답변 등록" }).click();
  await stalePage.getByRole("button", { name: "등록하기" }).click();
  await stalePage.getByRole("link", { name: "최신 내용 확인" }).click();
  await expect(stalePage.getByText(answer, { exact: true })).toBeVisible();
  await stalePage.close();

  await readerPage.reload();
  await expect(readerPage.getByText(answer, { exact: true })).toBeVisible();
  await expect(readerPage.getByText("답변 완료", { exact: true })).toBeVisible();
  await readerPage.getByRole("link", { name: "문의 목록으로" }).click();
  await readerPage.getByRole("link", { name: "답변 대기", exact: true }).click();
  await expect(readerPage.getByText("답변을 기다리는 문의가 없습니다.")).toBeVisible();
});
