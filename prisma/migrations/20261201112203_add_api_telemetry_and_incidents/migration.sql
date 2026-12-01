-- CreateEnum
CREATE TYPE "IncidentTone" AS ENUM ('ok', 'warn', 'down');

-- CreateEnum
CREATE TYPE "IncidentState" AS ENUM ('Investigating', 'Identified', 'Resolved');

-- CreateTable
CREATE TABLE "api_telemetry_buckets" (
    "id" TEXT NOT NULL,
    "bucketStart" TIMESTAMP(3) NOT NULL,
    "label" TEXT NOT NULL,
    "windowHours" INTEGER NOT NULL DEFAULT 2,
    "p50Ms" INTEGER NOT NULL DEFAULT 120,
    "p95Ms" INTEGER NOT NULL DEFAULT 280,
    "avgLatencyMs" INTEGER NOT NULL DEFAULT 180,
    "requestsCount" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "uptimePct" DOUBLE PRECISION NOT NULL DEFAULT 99.97,
    "environment" TEXT NOT NULL DEFAULT 'Production',
    "webhookId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "api_telemetry_buckets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api_incidents" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "IncidentState" NOT NULL DEFAULT 'Investigating',
    "tone" "IncidentTone" NOT NULL DEFAULT 'warn',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "webhookId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "api_incidents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "api_telemetry_buckets_bucketStart_idx" ON "api_telemetry_buckets"("bucketStart");

-- CreateIndex
CREATE INDEX "api_telemetry_buckets_webhookId_idx" ON "api_telemetry_buckets"("webhookId");

-- CreateIndex
CREATE INDEX "api_incidents_status_idx" ON "api_incidents"("status");

-- CreateIndex
CREATE INDEX "api_incidents_startedAt_idx" ON "api_incidents"("startedAt");

-- AddForeignKey
ALTER TABLE "api_telemetry_buckets" ADD CONSTRAINT "api_telemetry_buckets_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "webhooks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api_incidents" ADD CONSTRAINT "api_incidents_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "webhooks"("id") ON DELETE SET NULL ON UPDATE CASCADE;
