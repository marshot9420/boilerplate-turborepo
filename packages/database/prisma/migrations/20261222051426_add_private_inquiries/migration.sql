-- CreateTable
CREATE TABLE "inquiries" (
    "id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "message" VARCHAR(2000) NOT NULL,
    "answer" VARCHAR(4000),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "answered_at" TIMESTAMP(3),
    "author_id" UUID NOT NULL,
    "responder_id" UUID,

    CONSTRAINT "inquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inquiries_author_id_created_at_id_idx" ON "inquiries"("author_id", "created_at", "id");

-- CreateIndex
CREATE INDEX "inquiries_created_at_id_idx" ON "inquiries"("created_at", "id");

-- CreateIndex
CREATE INDEX "inquiries_answered_at_created_at_id_idx" ON "inquiries"("answered_at", "created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "inquiries_author_id_request_id_key" ON "inquiries"("author_id", "request_id");

-- AddForeignKey
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_responder_id_fkey" FOREIGN KEY ("responder_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
