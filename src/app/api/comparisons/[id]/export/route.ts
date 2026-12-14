import { NextResponse } from "next/server";
import { buildEvidencePack, EvidenceUnverifiableError, renderCsv, renderHtml } from "@/lib/export";
import { createDemoWorkspace } from "@/lib/domain";

type RouteParams = { params: Promise<{ id: string }> };

function getFormat(request: Request) {
  const value = new URL(request.url).searchParams.get("format") ?? "html";
  return value === "csv" || value === "json" || value === "html" ? value : "html";
}

function getAlertIds(request: Request) {
  const value = new URL(request.url).searchParams.get("alert_ids");
  return value ? value.split(",").filter(Boolean).slice(0, 50) : undefined;
}

async function handle(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const format = getFormat(request);
  const alertIds = getAlertIds(request);
  try {
    const pack = buildEvidencePack(createDemoWorkspace(), id, alertIds);
    const disposition = new URL(request.url).searchParams.get("disposition") === "inline" ? "inline" : "attachment";
    const filename = `veritytrail-evidence-pack-${id.slice(-8)}`;
    const headers = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": `${disposition}; filename="${filename}.${format === "html" ? "html" : format}"` });
    if (format === "json") { headers.set("Content-Type", "application/json; charset=utf-8"); return new NextResponse(JSON.stringify(pack, null, 2), { headers }); }
    if (format === "csv") { headers.set("Content-Type", "text/csv; charset=utf-8"); return new NextResponse(renderCsv(pack), { headers }); }
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    return new NextResponse(renderHtml(pack), { headers });
  } catch (error) {
    if (error instanceof EvidenceUnverifiableError) return NextResponse.json({ code: "EVIDENCE_UNVERIFIABLE" }, { status: 500 });
    if (error instanceof Error && error.message === "NOT_FOUND") return NextResponse.json({ code: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ code: "EXPORT_FAILED" }, { status: 500 });
  }
}

export async function GET(request: Request, context: RouteParams) { return handle(request, context); }
export async function POST(request: Request, context: RouteParams) {
  const body = await request.json().catch(() => ({})) as { format?: string; alert_ids?: string[] };
  const url = new URL(request.url);
  if (body.format) url.searchParams.set("format", body.format);
  if (body.alert_ids?.length) url.searchParams.set("alert_ids", body.alert_ids.join(","));
  return handle(new Request(url, request), context);
}

