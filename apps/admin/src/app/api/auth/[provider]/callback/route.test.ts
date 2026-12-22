import { NextRequest } from "next/server";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { URLS } from "@/constants";

import { GET } from "./route";

const adminAppUrl = vi.hoisted(() => "https://admin.example.com");

const handleOAuthCallbackMock = vi.hoisted(() => vi.fn());
const parseOAuthProviderIdMock = vi.hoisted(() => vi.fn());
const getConfiguredOAuthProviderIdsMock = vi.hoisted(() => vi.fn());

vi.mock("@/config/server-env", () => ({
  serverEnv: {
    ADMIN_APP_URL: adminAppUrl,
  },
}));

vi.mock("@repo/auth/server", () => ({
  getConfiguredOAuthProviderIds: getConfiguredOAuthProviderIdsMock,
  handleOAuthCallback: handleOAuthCallbackMock,
  parseOAuthProviderId: parseOAuthProviderIdMock,
}));

describe("Admin OAuth Callback Route", () => {
  beforeEach(() => {
    handleOAuthCallbackMock.mockReset();
    parseOAuthProviderIdMock.mockReset();
    getConfiguredOAuthProviderIdsMock.mockReturnValue(["google", "naver", "kakao"]);
  });

  it("제공자 설정이 비활성화되면 콜백을 처리하지 않는다", async () => {
    parseOAuthProviderIdMock.mockReturnValue("google");
    getConfiguredOAuthProviderIdsMock.mockReturnValue(["naver"]);

    const response = await GET(
      new NextRequest(`${adminAppUrl}/api/auth/google/callback?code=code&state=state`),
      { params: Promise.resolve({ provider: "google" }) },
    );

    expect(handleOAuthCallbackMock).not.toHaveBeenCalled();
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      `${adminAppUrl}${URLS.CLIENT.LOGIN}?error=invalid_oauth_provider`,
    );
  });

  it("유효하지 않은 provider면 로그인 페이지로 redirect한다", async () => {
    parseOAuthProviderIdMock.mockReturnValue(null);

    const request = new NextRequest(
      `${adminAppUrl}/api/auth/unknown/callback?code=code&state=state`,
    );

    const response = await GET(request, {
      params: Promise.resolve({
        provider: "unknown",
      }),
    });

    expect(parseOAuthProviderIdMock).toHaveBeenCalledWith("unknown");
    expect(handleOAuthCallbackMock).not.toHaveBeenCalled();

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      `${adminAppUrl}${URLS.CLIENT.LOGIN}?error=invalid_oauth_provider`,
    );
  });

  it("callback 처리가 성공하면 관리자 홈으로 redirect한다", async () => {
    parseOAuthProviderIdMock.mockReturnValue("google");
    handleOAuthCallbackMock.mockResolvedValue(undefined);

    const request = new NextRequest(
      `${adminAppUrl}${URLS.API.AUTH.GOOGLE_CALLBACK}?code=test-code&state=test-state`,
      {
        headers: {
          "x-forwarded-for": "203.0.113.10, 198.51.100.20",
          "user-agent": "vitest-user-agent",
        },
      },
    );

    const response = await GET(request, {
      params: Promise.resolve({
        provider: "google",
      }),
    });

    expect(parseOAuthProviderIdMock).toHaveBeenCalledWith("google");

    expect(handleOAuthCallbackMock).toHaveBeenCalledWith({
      providerId: "google",
      code: "test-code",
      state: "test-state",
      appBaseUrl: adminAppUrl,
      callbackPath: URLS.API.AUTH.OAUTH_CALLBACK("google"),
      ipAddress: "203.0.113.10",
      userAgent: "vitest-user-agent",
    });

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${adminAppUrl}${URLS.CLIENT.HOME}`);
  });

  it("x-forwarded-for가 없으면 x-real-ip를 전달한다", async () => {
    parseOAuthProviderIdMock.mockReturnValue("naver");
    handleOAuthCallbackMock.mockResolvedValue(undefined);

    const request = new NextRequest(
      `${adminAppUrl}${URLS.API.AUTH.NAVER_CALLBACK}?code=test-code&state=test-state`,
      {
        headers: {
          "x-real-ip": "203.0.113.30",
          "user-agent": "vitest-user-agent",
        },
      },
    );

    await GET(request, {
      params: Promise.resolve({
        provider: "naver",
      }),
    });

    expect(handleOAuthCallbackMock).toHaveBeenCalledWith({
      providerId: "naver",
      code: "test-code",
      state: "test-state",
      appBaseUrl: adminAppUrl,
      callbackPath: URLS.API.AUTH.OAUTH_CALLBACK("naver"),
      ipAddress: "203.0.113.30",
      userAgent: "vitest-user-agent",
    });
  });

  it("callback 처리 중 에러가 발생하면 로그인 실패 페이지로 redirect한다", async () => {
    parseOAuthProviderIdMock.mockReturnValue("kakao");
    handleOAuthCallbackMock.mockRejectedValue(new Error("OAuth failed"));

    const request = new NextRequest(
      `${adminAppUrl}${URLS.API.AUTH.KAKAO_CALLBACK}?code=test-code&state=test-state`,
    );

    const response = await GET(request, {
      params: Promise.resolve({
        provider: "kakao",
      }),
    });

    expect(handleOAuthCallbackMock).toHaveBeenCalled();

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      `${adminAppUrl}${URLS.CLIENT.LOGIN}?error=oauth_failed`,
    );
  });

  it("이메일 충돌이면 고정된 충돌 코드로 로그인 페이지에 redirect한다", async () => {
    parseOAuthProviderIdMock.mockReturnValue("google");
    handleOAuthCallbackMock.mockRejectedValue({
      code: "USER_OAUTH_EMAIL_CONFLICT",
      message: "이미 가입된 이메일입니다. 기존 로그인 방법으로 로그인해 주세요.",
    });

    const request = new NextRequest(
      `${adminAppUrl}${URLS.API.AUTH.GOOGLE_CALLBACK}?code=test-code&state=test-state`,
    );

    const response = await GET(request, {
      params: Promise.resolve({ provider: "google" }),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      `${adminAppUrl}${URLS.CLIENT.LOGIN}?error=oauth_email_conflict`,
    );
  });

  it("code와 state가 없으면 null로 callback handler에 전달한다", async () => {
    parseOAuthProviderIdMock.mockReturnValue("google");
    handleOAuthCallbackMock.mockResolvedValue(undefined);

    const request = new NextRequest(`${adminAppUrl}${URLS.API.AUTH.GOOGLE_CALLBACK}`);

    await GET(request, {
      params: Promise.resolve({
        provider: "google",
      }),
    });

    expect(handleOAuthCallbackMock).toHaveBeenCalledWith({
      providerId: "google",
      code: null,
      state: null,
      appBaseUrl: adminAppUrl,
      callbackPath: URLS.API.AUTH.OAUTH_CALLBACK("google"),
      ipAddress: null,
      userAgent: null,
    });
  });
});
