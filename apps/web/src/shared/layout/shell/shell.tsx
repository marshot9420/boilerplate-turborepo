import type { ReactNode } from "react";

import { Footer } from "../footer";
import { Header } from "../header";
import { Main } from "../main";

interface ShellProps {
  children: ReactNode;
}

export default function Shell({ children }: ShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-(--color-background) text-(--color-foreground)">
      <a
        href="#main"
        className="bg-surface text-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:p-3"
      >
        본문으로 건너뛰기
      </a>
      <Header />
      <Main>{children}</Main>
      <Footer />
    </div>
  );
}
