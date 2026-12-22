import { expect, test } from "@playwright/test";

test.describe("Web E2E", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("홈 화면에 접근할 수 있다", async ({ page }) => {
    const response = await page.goto("/");

    expect(response?.ok()).toBe(true);
    await expect(page.getByRole("heading", { name: /오늘 만든 것/ })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "주요 메뉴" })).toBeVisible();
    await page.getByRole("link", { name: "콘텐츠 둘러보기" }).click();
    await expect(page).toHaveURL(/\/contents$/);
    await page.getByRole("link", { name: "작업 노트" }).click();
    await page.getByRole("link", { name: "글 쓰기" }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});
