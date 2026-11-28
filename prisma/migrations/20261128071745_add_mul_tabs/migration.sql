-- CreateEnum
CREATE TYPE "Environment" AS ENUM ('Production', 'Staging', 'Development');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('operational', 'paused', 'failed');

-- CreateEnum
CREATE TYPE "JobState" AS ENUM ('active', 'idle', 'running');

-- CreateTable
CREATE TABLE "webhooks" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "method" TEXT NOT NULL DEFAULT 'POST',
    "path" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "environment" TEXT NOT NULL DEFAULT 'Production',
    "status" TEXT NOT NULL DEFAULT 'operational',
    "activity" TEXT NOT NULL DEFAULT 'active',
    "latencyMs" INTEGER NOT NULL,
    "uptime" TEXT NOT NULL,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "bars" INTEGER[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "webhooks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_endpoints" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "environment" TEXT NOT NULL DEFAULT 'Production',
    "events" TEXT[],
    "secret" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "successRate" DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    "lastDelivery" TEXT,
    "lastCode" INTEGER,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "samplePayload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "webhook_endpoints_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cron_jobs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "schedule" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "environment" "Environment" NOT NULL,
    "status" "JobStatus" NOT NULL,
    "state" "JobState" NOT NULL,
    "lastDurationMs" INTEGER,
    "lastRun" TIMESTAMP(3),
    "nextRun" TIMESTAMP(3),
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "runs" INTEGER[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cron_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "webhook_endpoints_client_idx" ON "webhook_endpoints"("client");

-- CreateIndex
CREATE INDEX "webhook_endpoints_status_idx" ON "webhook_endpoints"("status");

-- CreateIndex
CREATE INDEX "cron_jobs_client_idx" ON "cron_jobs"("client");

-- CreateIndex
CREATE INDEX "cron_jobs_status_idx" ON "cron_jobs"("status");

-- CreateIndex
CREATE INDEX "cron_jobs_state_idx" ON "cron_jobs"("state");

-- CreateIndex
CREATE INDEX "cron_jobs_environment_idx" ON "cron_jobs"("environment");
