import { InquiryListQuery } from "@repo/domain/inquiry/client";
import { getInquiriesService } from "@repo/domain/inquiry/server";

import { requirePageAdmin } from "@/shared/auth";
import { InquiryListView } from "@/views/inquiry";

export const metadata = { title: "1:1 문의", robots: { index: false, follow: false } };

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requirePageAdmin();
  const query = InquiryListQuery.safeParse(await searchParams);
  if (!query.success) return <InquiryListView error="조회 조건을 확인해 주세요." />;

  const result = await getInquiriesService(session.user, "admin", query.data);
  if (!result.ok) return <InquiryListView error={result.error.message} />;

  return <InquiryListView data={result.data} filter={query.data.filter} />;
}
