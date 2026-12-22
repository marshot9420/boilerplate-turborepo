import { describe, expect, it } from "vitest";

import { serverEnv, serverEnvSchema } from "@repo/env/server";

describe("OAuth 환경 설정", () => {
  it("배포 환경에서 생략한 두 키는 제공자를 비활성화한다", () => {
    const result = serverEnvSchema.parse({
      ...serverEnv,
      GOOGLE_CLIENT_ID: undefined,
      GOOGLE_CLIENT_SECRET: undefined,
    });
    expect(result.GOOGLE_CLIENT_ID).toBe("");
    expect(result.GOOGLE_CLIENT_SECRET).toBe("");
    expect(result).not.toHaveProperty("DIRECT_URL");
    expect(
      serverEnvSchema.safeParse({
        ...result,
        GOOGLE_CLIENT_ID: undefined,
        GOOGLE_CLIENT_SECRET: "fixture",
      }).success,
    ).toBe(false);
  });

  it("빈 값 두 개로 제공자를 끄고 다른 제공자만 설정할 수 있다", () => {
    const result = serverEnvSchema.safeParse({
      ...serverEnv,
      GOOGLE_CLIENT_ID: " ",
      GOOGLE_CLIENT_SECRET: "",
      NAVER_CLIENT_ID: "fixture",
      NAVER_CLIENT_SECRET: "fixture",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.GOOGLE_CLIENT_ID).toBe("");
  });

  it.each(["ID", "SECRET"])("한쪽만 비어 있으면 누락된 %s를 알려 준다", (field) => {
    const name = `KAKAO_CLIENT_${field}`;
    const result = serverEnvSchema.safeParse({
      ...serverEnv,
      KAKAO_CLIENT_ID: "fixture",
      KAKAO_CLIENT_SECRET: "fixture",
      [name]: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.path).toEqual([name]);
  });
});
