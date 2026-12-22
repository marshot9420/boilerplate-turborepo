import Image from "next/image";
import Link from "next/link";

import { URLS } from "@/constants";
import { LogoutButton } from "@/features/auth";

const navigationItems = [
  {
    label: "홈",
    href: URLS.CLIENT.HOME,
  },
  {
    label: "콘텐츠",
    href: URLS.CLIENT.CONTENTS,
  },
  { label: "1:1 문의", href: URLS.CLIENT.INQUIRIES },
] as const;

export interface HeaderViewProps {
  isAuthenticated?: boolean;
}

export default function HeaderView({ isAuthenticated = false }: HeaderViewProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-(--color-border) bg-(--color-background)/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 px-4 sm:px-6 md:gap-10 lg:px-8">
        <Link
          href={URLS.CLIENT.HOME}
          className="flex min-h-14 items-center gap-2 text-lg font-bold tracking-tight"
        >
          <Image src="/icon.svg" width={31} height={31} alt="" unoptimized />
          작업 노트
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="order-last flex w-full items-center gap-6 md:order-none md:w-auto md:flex-1"
        >
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-primary py-3 text-sm font-semibold transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-1">
          {isAuthenticated ? (
            <>
              <Link
                href={URLS.CLIENT.MY_PAGE}
                className="text-primary hover:bg-accent rounded-full px-2 py-3 text-sm font-semibold transition-colors sm:px-4"
              >
                마이페이지
              </Link>

              <LogoutButton className="h-11 px-2 sm:px-4" />
            </>
          ) : (
            <Link
              href={URLS.CLIENT.LOGIN}
              className="text-primary hover:bg-accent rounded-full px-2 py-3 text-sm font-semibold transition-colors sm:px-4"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
