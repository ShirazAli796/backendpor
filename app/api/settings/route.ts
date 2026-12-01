import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CIDR_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\/(?:3[0-2]|[12]?\d))?$/;
const SLACK_CHANNEL_REGEX = /^#[a-z0-9_-]{2,80}$/;

const ALLOWED_REGIONS = new Set([
  "eu-central-1 (Frankfurt)",
  "us-east-1 (N. Virginia)",
  "ap-south-1 (Mumbai)",
]);

const ALLOWED_API_VERSIONS = new Set([
  "v2.14 (Latest)",
  "v2.12 (LTS)",
  "v2.0 (Legacy)",
]);

const ALLOWED_RETRY_POLICIES = new Set([
  "Exponential (5 attempts)",
  "Linear (3 attempts)",
  "Strict (1 attempt)",
]);

function normalizeAllowedIps(raw: unknown): { ips: string[]; error?: string } {
  if (!Array.isArray(raw)) {
    return { ips: [], error: "Allowed IPs must be an array." };
  }
  const normalized: string[] = [];
  for (const entry of raw) {
    const ip = String(entry ?? "").trim();
    if (!ip) continue;
    if (!CIDR_REGEX.test(ip)) {
      return {
        ips: [],
        error: `Invalid IPv4 address or CIDR block: "${ip}".`,
      };
    }
    if (!normalized.includes(ip)) {
      normalized.push(ip);
    }
  }
  return { ips: normalized };
}

export async function GET() {
  try {
    const settings = await prisma.workspaceSetting.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error("GET /api/settings failed:", error);
    return NextResponse.json(
      { error: "Failed to load workspace settings" },
      { status: 500 },
    );
  }
}

async function handleSave(request: NextRequest) {
  try {
    const body = await request.json();

    const workspaceName = String(body?.workspaceName ?? "").trim();
    const workspaceSlug = String(body?.workspaceSlug ?? "")
      .trim()
      .toLowerCase();
    const primaryContact = String(body?.primaryContact ?? "")
      .trim()
      .toLowerCase();
    const region = String(body?.region ?? "eu-central-1 (Frankfurt)").trim();

    const apiVersion = String(body?.apiVersion ?? "v2.14 (Latest)").trim();
    const retryPolicy = String(
      body?.retryPolicy ?? "Exponential (5 attempts)",
    ).trim();
    const strictIdempotency = Boolean(body?.strictIdempotency);
    const autoPauseFailingWebhooks = Boolean(body?.autoPauseFailingWebhooks);

    const enforce2FA = Boolean(body?.enforce2FA);
    const { ips: allowedIps, error: ipListError } = normalizeAllowedIps(
      body?.allowedIps ?? [],
    );

    const slackChannel = String(body?.slackChannel ?? "")
      .trim()
      .toLowerCase();
    const latencyThresholdMs = Number(body?.latencyThresholdMs);
    const alertOnCronFail = Boolean(body?.alertOnCronFail);
    const alertOnKeyRotate = Boolean(body?.alertOnKeyRotate);

    if (workspaceName.length < 2 || workspaceName.length > 100) {
      return NextResponse.json(
        { error: "Workspace name must be between 2 and 100 characters." },
        { status: 400 },
      );
    }

    if (!SLUG_REGEX.test(workspaceSlug) || workspaceSlug.length > 64) {
      return NextResponse.json(
        {
          error:
            "Workspace slug must use lowercase letters, numbers, and hyphens only.",
        },
        { status: 400 },
      );
    }

    if (!EMAIL_REGEX.test(primaryContact)) {
      return NextResponse.json(
        { error: "Enter a valid engineering contact email address." },
        { status: 400 },
      );
    }

    if (!ALLOWED_REGIONS.has(region)) {
      return NextResponse.json(
        { error: "Select a valid gateway region." },
        { status: 400 },
      );
    }

    if (!ALLOWED_API_VERSIONS.has(apiVersion)) {
      return NextResponse.json(
        { error: "Select a valid default API version." },
        { status: 400 },
      );
    }

    if (!ALLOWED_RETRY_POLICIES.has(retryPolicy)) {
      return NextResponse.json(
        { error: "Select a valid webhook retry schedule." },
        { status: 400 },
      );
    }

    if (ipListError) {
      return NextResponse.json({ error: ipListError }, { status: 400 });
    }

    if (!SLACK_CHANNEL_REGEX.test(slackChannel)) {
      return NextResponse.json(
        { error: "Slack channel must start with '#' (e.g. #ops-integrations)." },
        { status: 400 },
      );
    }

    if (
      !Number.isFinite(latencyThresholdMs) ||
      latencyThresholdMs < 50 ||
      latencyThresholdMs > 60_000
    ) {
      return NextResponse.json(
        {
          error:
            "p95 latency threshold must be between 50 and 60,000 ms.",
        },
        { status: 400 },
      );
    }

    const data = {
      workspaceName,
      workspaceSlug,
      primaryContact,
      region,
      apiVersion,
      retryPolicy,
      strictIdempotency,
      autoPauseFailingWebhooks,
      enforce2FA,
      allowedIps,
      slackChannel,
      latencyThresholdMs: Math.round(latencyThresholdMs),
      alertOnCronFail,
      alertOnKeyRotate,
    };

    const settings = await prisma.workspaceSetting.upsert({
      where: { id: "default" },
      update: data,
      create: {
        id: "default",
        ...data,
      },
    });

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error("Save /api/settings failed:", error);
    return NextResponse.json(
      { error: "Failed to save workspace settings" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  return handleSave(request);
}

export async function PATCH(request: NextRequest) {
  return handleSave(request);
}