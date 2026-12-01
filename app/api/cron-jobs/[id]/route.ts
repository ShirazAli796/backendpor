import { NextRequest, NextResponse } from "next/server";
import { JobState, JobStatus } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.cronJob.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Cron job not found" }, { status: 404 });
    }

    const nextState =
      body?.state && Object.values(JobState).includes(body.state as JobState)
        ? (body.state as JobState)
        : existing.state;

    const nextStatus =
      body?.status && Object.values(JobStatus).includes(body.status as JobStatus)
        ? (body.status as JobStatus)
        : nextState === JobState.active && existing.status === JobStatus.paused
          ? JobStatus.operational
          : existing.status;

    const updated = await prisma.cronJob.update({
      where: { id },
      data: {
        state: nextState,
        status: nextStatus,
        nextRun:
          nextState === JobState.active
            ? new Date(Date.now() + 15 * 60 * 1000)
            : null,
      },
    });

    return NextResponse.json({ cronJob: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/cron-jobs/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update cron job" },
      { status: 500 },
    );
  }
}