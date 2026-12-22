import { randomUUID } from "node:crypto";

import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const DEMO_DURATION_MS = 30 * 60_000;
const SAMPLE_NOTES = [
  [
    "첫 앱을 공개하고 받은 세 가지 피드백",
    "처음 방문한 친구가 어디에서 멈추는지 지켜봤습니다. 다음 버전에서는 첫 화면의 설명을 더 짧게 다듬어 보려고 합니다.",
  ],
  [
    "신청 폼에서 입력 항목 두 개를 덜어냈어요",
    "모임에 필요한 이름과 연락 수단만 남겼습니다. 나머지는 참석이 확정된 뒤에 물어봅니다.",
  ],
  [
    "휴대폰으로도 읽기 편한 글 목록 만들기",
    "작은 화면에서는 글 제목을 먼저 보여 주고 작성일은 다음 줄로 옮겼습니다.",
  ],
  [
    "팀의 회의록을 한곳에 모은 이유",
    "지난 결정을 검색할 수 있도록 제목과 본문을 나누고, 정리한 내용을 함께 검토했습니다.",
  ],
  ["매일 작업을 기록하기로 했습니다", "오늘 만든 것과 내일 해 볼 일을 한 줄씩 남겨 보려 합니다."],
] as const;

async function allowOnlyApp(page: Page, baseURL: string) {
  await page
    .context()
    .route("**/*", (route) =>
      new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort(),
    );
}

async function explore(web: Page, admin: Page) {
  if (web.isClosed() || admin.isClosed()) return;
  await new Promise<void>((resolve) => {
    function finish() {
      clearTimeout(timer);
      web.off("close", finish);
      admin.off("close", finish);
      resolve();
    }
    const timer = setTimeout(finish, DEMO_DURATION_MS);
    web.once("close", finish);
    admin.once("close", finish);
  });
}

test("로컬 회원과 관리자로 작업 노트 둘러보기", async ({
  page,
  readerPage,
  actor,
  reader,
  database,
  baseURL,
}, testInfo) => {
  const interactive = testInfo.project.name === "browser";
  if (interactive) test.setTimeout(DEMO_DURATION_MS + 120_000);
  await allowOnlyApp(page, baseURL!);
  await allowOnlyApp(readerPage, process.env.WEB_E2E_BASE_URL!);

  const now = Date.now();
  const inquiry = {
    id: randomUUID(),
    authorId: reader.id,
    requestId: randomUUID(),
    title: "작성한 글을 어디서 수정할 수 있나요?",
    message: "어제 올린 글에 내용을 추가하고 싶어요. 수정 방법을 알려 주세요.",
  };
  await database.$transaction([
    database.user.update({
      where: { id: actor.id },
      data: { name: "관리자", nickname: "운영자_" + actor.id.slice(0, 6) },
    }),
    database.user.update({
      where: { id: reader.id },
      data: { name: "김하늘", nickname: "하늘_" + reader.id.slice(0, 6) },
    }),
    database.content.createMany({
      data: SAMPLE_NOTES.map(([title, content], index) => ({
        title,
        content,
        status: "PUBLISHED" as const,
        authorId: reader.id,
        createdAt: new Date(now - index * 86_400_000),
      })),
    }),
    database.inquiry.create({ data: inquiry }),
  ]);

  await Promise.all([readerPage.goto("/"), page.goto("/")]);
  await expect(readerPage.getByRole("link", { name: "마이페이지" })).toBeVisible();
  await expect(readerPage.getByText(SAMPLE_NOTES[0][0], { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "대시보드" })).toBeVisible();
  if (interactive) {
    await readerPage.bringToFront();
    console.info(
      "회원 창에서 글을 쓰고 관리자 창에서 확인해 보세요. 한 창을 닫거나 30분이 지나면 종료합니다.",
    );
    await explore(readerPage, page);
    return;
  }

  await page.getByRole("link", { name: /답변 대기/ }).click();
  await page.locator(`a[href^="/inquiries/${inquiry.id}"]`).click();
  await expect(page.getByText(inquiry.message, { exact: true })).toBeVisible();
  await expect(page.getByLabel("운영자 답변")).toBeVisible();
  await readerPage.getByRole("link", { name: "1:1 문의", exact: true }).click();
  await readerPage.getByRole("link").filter({ hasText: inquiry.title }).click();
  await expect(readerPage.getByText(inquiry.message, { exact: true })).toBeVisible();
  await expect(readerPage.getByLabel("운영자 답변")).toHaveCount(0);
  const finished = explore(readerPage, page);
  await readerPage.close();
  await finished;
});
