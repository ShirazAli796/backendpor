import { NextRequest, NextResponse } from "next/server";
import {
  Environment,
  JobState,
  JobStatus,
  Prisma,
} from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const CRON_FIELD_REGEX =
  /^(\*(?:\/\d+)?|\d+(?:-\d+)?(?:\/\d+)?(?:,\d+(?:-\d+)?(?:\/\d+)?)*)$/;

export function isValidCronExpression(expr: string): boolean {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return false;
  return parts.every((part) => CRON_FIELD_REGEX.test(part));
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const environmentParam = searchParams.get("environment");
    const statusParam = searchParams.get("status");
    const stateParam = searchParams.get("state");

    const where: Prisma.CronJobWhereInput = {};

    if (
      environmentParam &&
      environmentParam !== "All" &&
      Object.values(Environment).includes(environmentParam as Environment)
    ) {
      where.environment = environmentParam as Environment;
    }

    if (
      statusParam &&
      statusParam !== "All" &&
      Object.values(JobStatus).includes(statusParam as JobStatus)
    ) {
      where.status = statusParam as JobStatus;
    }

    if (
      stateParam &&
      stateParam !== "All" &&
      Object.values(JobState).includes(stateParam as JobState)
    ) {
      where.state = stateParam as JobState;
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { schedule: { contains: q, mode: "insensitive" } },
        { target: { contains: q, mode: "insensitive" } },
        { service: { contains: q, mode: "insensitive" } },
        { client: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const cronJobs = await prisma.cronJob.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ cronJobs }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cron-jobs failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch cron jobs" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = String(body?.name ?? "").trim();
    const client = String(body?.client ?? "").trim();
    const schedule = String(body?.schedule ?? "").trim();
    const target = String(body?.target ?? "").trim();
    const service = String(body?.service ?? "").trim();
    const description = String(body?.description ?? "").trim();

    const environmentRaw = String(body?.environment ?? "Production").trim();
    const stateRaw = String(body?.state ?? "active").trim();
    const statusRaw = String(body?.status ?? "operational").trim();

    if (name.length < 3 || name.length > 100) {
      return NextResponse.json(
        { error: "Job name must be between 3 and 100 characters." },
        { status: 400 },
      );
    }

    if (client.length < 2 || client.length > 100) {
      return NextResponse.json(
        { error: "Client name must be between 2 and 100 characters." },
        { status: 400 },
      );
    }

    if (!isValidCronExpression(schedule)) {
      return NextResponse.json(
        { error: "Provide a valid 5-field cron expression (e.g. */15 * * * *)." },
        { status: 400 },
      );
    }

    if (!target.startsWith("/") && !/^https?:\/\//i.test(target) && !/^[a-z]+:\/\//i.test(target)) {
      return NextResponse.json(
        { error: "Target must start with '/' or a valid scheme (e.g. /jobs/sync)." },
        { status: 400 },
      );
    }

    if (service.length < 2 || service.length > 80) {
      return NextResponse.json(
        { error: "Service must be between 2 and 80 characters." },
        { status: 400 },
      );
    }

    if (description.length < 10 || description.length > 500) {
      return NextResponse.json(
        { error: "Description must be between 10 and 500 characters." },
        { status: 400 },
      );
    }

    const environment: Environment = Object.values(Environment).includes(
      environmentRaw as Environment,
    )
      ? (environmentRaw as Environment)
      : Environment.Production;

    const state: JobState = Object.values(JobState).includes(
      stateRaw as JobState,
    )
      ? (stateRaw as JobState)
      : JobState.active;

    const status: JobStatus = Object.values(JobStatus).includes(
      statusRaw as JobStatus,
    )
      ? (statusRaw as JobStatus)
      : JobStatus.operational;

    let lastDurationMs: number | null = null;
    if (status !== JobStatus.failed) {
      const parsed = Number(body?.lastDurationMs);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 3_600_000) {
        return NextResponse.json(
          { error: "Duration must be between 1 and 3,600,000 ms." },
          { status: 400 },
        );
      }
      lastDurationMs = Math.round(parsed);
    }

    const now = new Date();
    const nextRunDate = new Date(now.getTime() + 15 * 60 * 1000);
    const id = `cron-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    const runs =
      status === JobStatus.failed
        ? [30, 35, 55, 80, 100, 100, 100, 100, 100, 100, 100, 100]
        : [28, 30, 29, 32, 27, 30, 31, 29, 28, 30, 29, 28];

    const cronJob = await prisma.cronJob.create({
      data: {
        id,
        name,
        schedule,
        target,
        service,
        client,
        environment,
        status,
        state,
        lastDurationMs,
        lastRun: now,
        nextRun: state === JobState.active ? nextRunDate : null,
        createdOn: now,
        description,
        runs,
      },
    });

    return NextResponse.json({ cronJob }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cron-jobs failed:", error);
    return NextResponse.json(
      { error: "Failed to create cron job" },
      { status: 500 },
    );
  }
}