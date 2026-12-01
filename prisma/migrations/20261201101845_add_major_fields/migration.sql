-- AlterEnum
ALTER TYPE "IntegrationKind" ADD VALUE 'Webhook';

-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "webhookEndpointId" TEXT;

-- CreateIndex
CREATE INDEX "documents_webhookId_idx" ON "documents"("webhookId");

-- CreateIndex
CREATE INDEX "documents_cronJobId_idx" ON "documents"("cronJobId");

-- CreateIndex
CREATE INDEX "documents_webhookEndpointId_idx" ON "documents"("webhookEndpointId");

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_webhookEndpointId_fkey" FOREIGN KEY ("webhookEndpointId") REFERENCES "webhook_endpoints"("id") ON DELETE SET NULL ON UPDATE CASCADE;
