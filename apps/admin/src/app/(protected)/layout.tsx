import type { ReactNode } from "react";

import { LogoutButton } from "@/features/auth";
import { Layout } from "@/shared";
import { requirePageAdmin } from "@/shared/auth";

export const runtime = "nodejs";

interface ProtectedLayoutProps {
  children: ReactNode;
}

export default async function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const session = await requirePageAdmin();

  return (
    <Layout
      user={{
        email: session.user.email,
        nickname: session.user.nickname ?? null,
      }}
      headerActions={<LogoutButton />}
    >
      {children}
    </Layout>
  );
}
