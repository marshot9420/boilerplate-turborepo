import { expect, test } from "./fixtures";

test("관리 글 목록에서 상태와 작성자 조건을 유지해 다음과 이전 페이지를 조회한다", async ({
  page,
  database,
  author,
}) => {
  await database.content.createMany({
    data: ["A 글", "B 글"].map((title) => ({
      authorId: author.id,
      status: "HIDDEN" as const,
      title,
      content: "관리 목록 페이지 이동 검증",
    })),
  });
  const filter = new URLSearchParams({
    authorId: author.id,
    status: "HIDDEN",
    sort: "TITLE",
    order: "asc",
    limit: "1",
  });
  const response = await page.goto(`/contents?${filter}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByText("A 글", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "다음 페이지로 이동" }).click();
  await expect(page.getByText("B 글", { exact: true })).toBeVisible();
  await expect(page.getByLabel("상태")).toHaveValue("HIDDEN");
  await expect(page.getByLabel("표시 개수")).toHaveValue("1");
  await expect(page.getByLabel("작성자 ID")).toHaveValue(author.id);
  await page.getByRole("link", { name: "이전 페이지로 이동" }).click();
  await expect(page.getByText("A 글", { exact: true })).toBeVisible();
});

test("사용자 목록에서 검색과 정렬 조건을 유지한다", async ({ page, reader, actor, database }) => {
  const results = page.getByRole("main");
  const prefix = actor.id.slice(0, 12);
  const first = `${prefix}a@example.com`;
  const second = `${prefix}b@example.com`;
  await database.user.update({ where: { id: reader.id }, data: { email: first } });
  await database.user.update({ where: { id: actor.id }, data: { email: second } });
  const response = await page.goto(
    `/users?keyword=${prefix}&status=ACTIVE&sortKey=EMAIL&sortDirection=asc&limit=1`,
  );
  expect(response?.status()).toBe(200);
  await expect(results.getByText(first, { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "다음 페이지로 이동" }).click();
  await expect(results.getByText(second, { exact: true })).toBeVisible();
  const query = new URL(page.url()).searchParams;
  expect(query.get("keyword")).toBe(prefix);
  expect(query.get("status")).toBe("ACTIVE");
  expect(query.get("sortKey")).toBe("EMAIL");
  expect(query.get("sortDirection")).toBe("asc");
  await page.getByRole("link", { name: "이전 페이지로 이동" }).click();
  await expect(results.getByText(first, { exact: true })).toBeVisible();
});
