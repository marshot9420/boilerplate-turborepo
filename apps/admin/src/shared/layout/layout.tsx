import type { ReactNode } from "react";

import { SidebarLayout } from "@repo/design-system/admin";

import { Footer } from "@/shared/footer";
import { Header } from "@/shared/header";
import { Main } from "@/shared/main";
import { Sidebar, type SidebarUser } from "@/shared/sidebar";

export interface LayoutProps {
  children: ReactNode;
  user?: SidebarUser;
  headerActions?: ReactNode;
}

export default function Layout({ children, user, headerActions }: LayoutProps) {
  return (
    <SidebarLayout className="min-h-screen">
      <a
        href="#main"
        className="bg-surface text-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:p-3"
      >
        본문으로 건너뛰기
      </a>
      <Sidebar user={user} />

      <div className="bg-background flex min-h-screen min-w-0 flex-1 flex-col">
        <Header actions={headerActions} />
        <Main>{children}</Main>
        <Footer />
      </div>
    </SidebarLayout>
  );
}
