import type { Meta, StoryObj } from "@repo/storybook-config/nextjs";

import CreateInquiryForm from "./create-inquiry-form";

const meta = {
  title: "Features/Inquiry/CreateInquiryForm",
  component: CreateInquiryForm,
  args: {
    requestId: "c4b247bb-ceb7-4400-b689-676810fe5970",
    action: async () => ({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "입력값을 확인해 주세요.",
      fieldErrors: { title: ["제목을 확인해 주세요."] },
    }),
  },
} satisfies Meta<typeof CreateInquiryForm>;
export default meta;

type Story = StoryObj<typeof CreateInquiryForm>;
export const Validation: Story = {};
