import { defineConfig } from "prisma/config";

// Generating the client for either Next.js build needs no migration credentials.
export default defineConfig({ schema: "prisma/schema.prisma" });
