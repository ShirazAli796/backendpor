-- CreateTable
CREATE TABLE "workspace_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "workspaceName" TEXT NOT NULL DEFAULT 'Core Integration Hub',
    "workspaceSlug" TEXT NOT NULL DEFAULT 'core-integrations',
    "primaryContact" TEXT NOT NULL DEFAULT 'ops-integrations@portal.dev',
    "region" TEXT NOT NULL DEFAULT 'eu-central-1 (Frankfurt)',
    "apiVersion" TEXT NOT NULL DEFAULT 'v2.14 (Latest)',
    "retryPolicy" TEXT NOT NULL DEFAULT 'Exponential (5 attempts)',
    "strictIdempotency" BOOLEAN NOT NULL DEFAULT true,
    "autoPauseFailingWebhooks" BOOLEAN NOT NULL DEFAULT true,
    "enforce2FA" BOOLEAN NOT NULL DEFAULT true,
    "allowedIps" TEXT[] DEFAULT ARRAY['198.51.100.24/32', '203.0.113.0/24']::TEXT[],
    "slackChannel" TEXT NOT NULL DEFAULT '#ops-integrations',
    "latencyThresholdMs" INTEGER NOT NULL DEFAULT 800,
    "alertOnCronFail" BOOLEAN NOT NULL DEFAULT true,
    "alertOnKeyRotate" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workspace_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "workspace_settings_workspaceSlug_key" ON "workspace_settings"("workspaceSlug");
