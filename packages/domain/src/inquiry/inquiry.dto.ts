import type { PaginationMeta } from "@repo/core/pagination";

export interface InquiryResponse {
  id: string;
  title: string;
  createdAt: string;
  answeredAt: string | null;
}

export interface InquiryDetailResponse extends InquiryResponse {
  message: string;
  answer: string | null;
}

export interface InquiryListResponse {
  items: InquiryResponse[];
  meta: PaginationMeta;
}

export interface InquiryReceipt {
  id: string;
}
