import { NextRequest, NextResponse } from "next/server";
import {
  DocCategory,
  IntegrationKind,
  Prisma,
} from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getStorageDriver } from "@/lib/storage";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = [
  ".md",
  ".mdx",
  ".json",
  ".yaml",
  ".yml",
  ".pdf",
  ".txt",
];

function isTextLikeFile(fileName: string, mimeType: string): boolean {
  const lower = fileName.toLowerCase();
  return (
    mimeType.startsWith("text/") ||
    mimeType === "application/json" ||
    lower.endsWith(".md") ||
    lower.endsWith(".mdx") ||
    lower.endsWith(".json") ||
    lower.endsWith(".yaml") ||
    lower.endsWith(".yml") ||
    lower.endsWith(".txt")
  );
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const categoryParam = searchParams.get("category");
    const kindParam = searchParams.get("kind");

    const where: Prisma.DocumentWhereInput = {};

    if (
      categoryParam &&
      categoryParam !== "All" &&
      Object.values(DocCategory).includes(categoryParam as DocCategory)
    ) {
      where.category = categoryParam as DocCategory;
    }

    if (kindParam && kindParam !== "All") {
      // UI uses "Cron Job", Prisma enum uses "CronJob"
      const normalizedKind =
        kindParam === "Cron Job" ? IntegrationKind.CronJob : kindParam;
      if (
        Object.values(IntegrationKind).includes(
          normalizedKind as IntegrationKind,
        )
      ) {
        where.kind = normalizedKind as IntegrationKind;
      }
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { clientName: { contains: q, mode: "insensitive" } },
        { apiReference: { contains: q, mode: "insensitive" } },
        { fileName: { contains: q, mode: "insensitive" } },
      ];
    }

    const documents = await prisma.document.findMany({
      where,
      include: {
        webhook: {
          select: { id: true, title: true, method: true, path: true },
        },
        cronJob: {
          select: { id: true, name: true, schedule: true, target: true },
        },
        webhookEndpoint: {
          select: { id: true, name: true, url: true, events: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ documents }, { status: 200 });
  } catch (error) {
    console.error("GET /api/documents failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const title = String(formData.get("title") ?? "").trim();
    const clientName =
      String(formData.get("clientName") ?? "").trim() || "All Platform Clients";
    const apiReference = String(formData.get("apiReference") ?? "").trim();
    const version = String(formData.get("version") ?? "v2.14.0").trim();
    const descriptionInput = String(formData.get("description") ?? "").trim();
    const kindRaw = String(formData.get("kind") ?? "API").trim();
    const categoryRaw = String(formData.get("category") ?? "Reference").trim();
    const highlightsRaw = String(formData.get("highlights") ?? "");

    const fileEntry = formData.get("file");
    const file =
      fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

    if (!title || title.length < 3) {
      return NextResponse.json(
        { error: "Title must be at least 3 characters." },
        { status: 400 },
      );
    }

    if (!apiReference) {
      return NextResponse.json(
        { error: "API reference is required." },
        { status: 400 },
      );
    }

    if (!descriptionInput && !file) {
      return NextResponse.json(
        { error: "Provide a description or upload a file." },
        { status: 400 },
      );
    }

    const prismaKind: IntegrationKind =
      kindRaw === "Cron Job" || kindRaw === "CronJob"
        ? IntegrationKind.CronJob
        : kindRaw === "Webhook"
          ? IntegrationKind.Webhook
          : IntegrationKind.API;

    const prismaCategory: DocCategory = Object.values(DocCategory).includes(
      categoryRaw as DocCategory,
    )
      ? (categoryRaw as DocCategory)
      : DocCategory.Reference;

    const rawTargetId = String(formData.get("targetId") ?? "").trim() || null;

    let webhookId: string | null = null;
    let cronJobId: string | null = null;
    let webhookEndpointId: string | null = null;

    if (rawTargetId) {
      if (prismaKind === IntegrationKind.CronJob) {
        const job = await prisma.cronJob.findUnique({
          where: { id: rawTargetId },
          select: { id: true },
        });
        if (!job) {
          return NextResponse.json(
            { error: "Selected Cron Job does not exist." },
            { status: 400 },
          );
        }
        cronJobId = job.id;
      } else if (prismaKind === IntegrationKind.Webhook) {
        const endpoint = await prisma.webhookEndpoint.findUnique({
          where: { id: rawTargetId },
          select: { id: true },
        });
        if (!endpoint) {
          return NextResponse.json(
            { error: "Selected Client Webhook does not exist." },
            { status: 400 },
          );
        }
        webhookEndpointId = endpoint.id;
      } else {
        const api = await prisma.webhook.findUnique({
          where: { id: rawTargetId },
          select: { id: true },
        });
        if (!api) {
          return NextResponse.json(
            { error: "Selected API does not exist." },
            { status: 400 },
          );
        }
        webhookId = api.id;
      }
    }

    let storedFile: Awaited<
      ReturnType<ReturnType<typeof getStorageDriver>["save"]>
    > | null = null;
    let textPreview: string | null = null;

    if (file) {
      const lowerName = file.name.toLowerCase();
      const validExt = ALLOWED_EXTENSIONS.some((ext) =>
        lowerName.endsWith(ext),
      );
      if (!validExt) {
        return NextResponse.json(
          { error: "Unsupported file format." },
          { status: 400 },
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "File exceeds 5 MB limit." },
          { status: 400 },
        );
      }

      const folder =
        prismaKind === IntegrationKind.CronJob
          ? "cron-jobs"
          : prismaKind === IntegrationKind.Webhook
            ? "webhooks"
            : "apis";

      const driver = getStorageDriver();
      storedFile = await driver.save(file, folder);

      if (isTextLikeFile(file.name, storedFile.mimeType)) {
        textPreview = await file.text();
      }
    }

    const baseSlug = toSlug(title) || "document";
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    const routePrefix =
      prismaKind === IntegrationKind.CronJob
        ? "cron-jobs"
        : prismaKind === IntegrationKind.Webhook
          ? "webhooks"
          : "apis";

    const href = `/documents/${routePrefix}/${uniqueSlug}`;

    const highlights = highlightsRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8);

    const document = await prisma.document.create({
      data: {
        title,
        slug: uniqueSlug,
        description:
          descriptionInput ||
          `Attached specification (${file?.name}) under ${apiReference}.`,
        category: prismaCategory,
        kind: prismaKind,
        apiReference,
        clientName,
        version: version || "v2.14.0",
        href,
        highlights,
        fileName: file?.name ?? null,
        fileSize: storedFile?.size ?? null,
        fileMimeType: storedFile?.mimeType ?? null,
        fileContent: textPreview,
        storageProvider: storedFile?.provider ?? "local",
        storageKey: storedFile?.storageKey ?? null,
        webhookId,
        cronJobId,
        webhookEndpointId,
      },
      include: {
        webhook: true,
        cronJob: true,
        webhookEndpoint: true,
      },
    });

    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    console.error("POST /api/documents failed:", error);
    return NextResponse.json(
      { error: "Failed to create document" },
      { status: 500 },
    );
  }
}