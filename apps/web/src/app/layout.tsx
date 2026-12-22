import "./globals.css";

import type { Metadata } from "next";

import type { ReactNode } from "react";

import { ToastProvider } from "@repo/design-system/toast";

import { serverEnv } from "@/config/server-env";
import { Shell } from "@/shared/layout";

export const metadata: Metadata = {
  metadataBase: new URL(serverEnv.WEB_APP_URL),
  title: { default: "작업 노트", template: "%s | 작업 노트" },
  description: "작은 시도부터 첫 출시까지, 만드는 사람들이 작업 과정을 나누는 커뮤니티입니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const isDev = serverEnv.NODE_ENV !== "production";

  return (
    <html lang="ko" data-ds-theme="web" data-ds-mode="light">
      <body
        {...(isDev ? { suppressHydrationWarning: true } : {})} // Brave 브라우저에서 발생하는 개발 환경 문제 (`cz-shortcut-listen="true"` 주입 문제)
      >
        <Shell>{children}</Shell>

        <ToastProvider />
      </body>
    </html>
  );
}
