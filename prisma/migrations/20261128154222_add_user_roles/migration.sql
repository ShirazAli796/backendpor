-- CreateEnum
CREATE TYPE "DocCategory" AS ENUM ('Guides', 'Reference', 'SDKs', 'Runbooks', 'Changelog');

-- CreateEnum
CREATE TYPE "IntegrationKind" AS ENUM ('API', 'CronJob');

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'VIEWER';

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "DocCategory" NOT NULL DEFAULT 'Reference',
    "kind" "IntegrationKind" NOT NULL DEFAULT 'API',
    "apiReference" TEXT NOT NULL,
    "clientName" TEXT NOT NULL DEFAULT 'All Platform Clients',
    "version" TEXT NOT NULL DEFAULT 'v2.14.0',
    "href" TEXT NOT NULL,
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "fileName" TEXT,
    "fileSize" INTEGER,
    "fileMimeType" TEXT,
    "fileContent" TEXT,
    "webhookId" TEXT,
    "cronJobId" TEXT,
    "authorId" TEXT,
    "createdDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "documents_slug_key" ON "documents"("slug");

-- CreateIndex
CREATE INDEX "documents_category_idx" ON "documents"("category");

-- CreateIndex
CREATE INDEX "documents_kind_idx" ON "documents"("kind");

-- CreateIndex
CREATE INDEX "documents_clientName_idx" ON "documents"("clientName");

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "webhooks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_cronJobId_fkey" FOREIGN KEY ("cronJobId") REFERENCES "cron_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
