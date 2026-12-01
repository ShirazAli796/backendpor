import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Environment, Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

function generateSigningSecret(environment: Environment): string {
    const prefix =
        environment === Environment.Production ? "whsec_live_" : "whsec_test_";
    return `${prefix}${crypto.randomBytes(16).toString("hex")}`;
}

function isValidEndpointUrl(rawUrl: string, environment: Environment): string | null {
    let parsed: URL;
    try {
        parsed = new URL(rawUrl);
    } catch {
        return "Enter a valid endpoint URL (e.g. https://client.example/webhooks).";
    }

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return "Endpoint URL must use https:// or http://.";
    }

    if (environment === Environment.Production && parsed.protocol !== "https:") {
        return "Production client webhooks must use https://.";
    }

    if (!parsed.hostname || !parsed.hostname.includes(".")) {
        return "Endpoint URL must include a valid domain or host.";
    }

    return null;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const q = searchParams.get("q")?.trim() ?? "";
        const statusParam = searchParams.get("status");
        const envParam = searchParams.get("environment");

        const where: Prisma.WebhookEndpointWhereInput = {};

        if (statusParam && statusParam !== "All") {
            where.status = statusParam;
        }

        if (
            envParam &&
            envParam !== "All" &&
            Object.values(Environment).includes(envParam as Environment)
        ) {
            where.environment = envParam as Environment;
        }

        if (q) {
            where.OR = [
                { name: { contains: q, mode: "insensitive" } },
                { url: { contains: q, mode: "insensitive" } },
                { client: { contains: q, mode: "insensitive" } },
                { events: { has: q } },
            ];
        }

        const endpoints = await prisma.webhookEndpoint.findMany({
            where,
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ endpoints }, { status: 200 });
    } catch (error) {
        console.error("GET /api/webhook-endpoints failed:", error);
        return NextResponse.json(
            { error: "Failed to fetch client webhook endpoints" },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const name = String(body?.name ?? "").trim();
        const client = String(body?.client ?? "").trim();
        const url = String(body?.url ?? "").trim();
        const environmentRaw = String(body?.environment ?? "Production").trim();
        const eventsInput: unknown[] = Array.isArray(body?.events)
            ? body.events
            : [];

        const events: string[] = Array.from(
            new Set<string>(
                eventsInput
                    .map((ev: unknown): string => String(ev ?? "").trim())
                    .filter((ev: string) => ev.length > 0),
            ),
        );

        if (name.length < 3 || name.length > 100) {
            return NextResponse.json(
                { error: "Webhook name must be between 3 and 100 characters." },
                { status: 400 },
            );
        }

        if (client.length < 2 || client.length > 100) {
            return NextResponse.json(
                { error: "Client name must be between 2 and 100 characters." },
                { status: 400 },
            );
        }

        const environment: Environment = Object.values(Environment).includes(
            environmentRaw as Environment,
        )
            ? (environmentRaw as Environment)
            : Environment.Production;

        const urlError = isValidEndpointUrl(url, environment);
        if (urlError) {
            return NextResponse.json({ error: urlError }, { status: 400 });
        }

        if (events.length === 0) {
            return NextResponse.json(
                { error: "Select at least one subscribed event." },
                { status: 400 },
            );
        }

        const now = new Date();
        const id = `wh-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
        const secret = generateSigningSecret(environment);

        const samplePayload: Prisma.InputJsonValue = {
            id: `evt_${Date.now().toString(36)}`,
            type: events[0],
            client,
            environment: environment.toLowerCase(),
            created_at: now.toISOString(),
            data: {
                webhook_id: id,
                webhook_name: name,
                subscribed_events: events,
            },
        };

        const endpoint = await prisma.webhookEndpoint.create({
            data: {
                id,
                name,
                url,
                client,
                environment,
                events,
                secret,
                status: "active",
                successRate: 100.0,
                lastDelivery: "Never",
                lastCode: null,
                createdOn: now,
                samplePayload,
            },
        });

        return NextResponse.json({ endpoint }, { status: 201 });
    } catch (error) {
        console.error("POST /api/webhook-endpoints failed:", error);
        return NextResponse.json(
            { error: "Failed to register client webhook endpoint" },
            { status: 500 },
        );
    }
}