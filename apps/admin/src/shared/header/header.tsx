import type { ReactNode } from "react";

import { Container } from "@repo/design-system/admin";

import { NAVIGATION_ITEMS } from "@/constants";
import { NavigationLink } from "@/shared/navigation-link";

export interface HeaderProps {
  actions?: ReactNode;
}

export default function Header({ actions }: HeaderProps) {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-10 border-b backdrop-blur">
      <Container size="full" padding="md" className="flex h-16 items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold">
            <span className="mr-2 lg:hidden">작업 노트</span>
            <span>운영 관리</span>
          </p>
        </div>

        {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
      </Container>
      <nav aria-label="모바일 메뉴" className="flex flex-wrap gap-x-1 px-3 pb-2 lg:hidden">
        {NAVIGATION_ITEMS.map((item) => (
          <NavigationLink key={item.href} item={item} compact />
        ))}
      </nav>
    </header>
  );
}
