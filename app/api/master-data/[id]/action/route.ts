import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ROLE_PENDING_STATUS, NEXT_STATUS } from "@/lib/utils";

// Approval level per role
const ROLE_LEVEL: Record<string, number> = {
  VALIDATOR: 1, L1_APPROVER: 2, L2_APPROVER: 3, MDC: 4,
};

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { role, id: userId } = session.user;
  const body = await req.json();
  const { action, comments } = body as { action: string; comments?: string };

  const record = await prisma.customerMasterRecord.findUnique({ where: { id: params.id } });
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // ── SUBMIT (Requestor) ────────────────────────────────────────────────────
  if (action === "SUBMIT") {
    if (role !== "REQUESTOR") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (record.submittedById !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (!["DRAFT", "REJECTED"].includes(record.status)) {
      return NextResponse.json({ error: "Cannot submit in current status" }, { status: 400 });
    }
    const updated = await prisma.customerMasterRecord.update({
      where: { id: params.id },
      data: { status: "PENDING_VALIDATION", submittedAt: new Date(), rejectionReason: null },
    });
    return NextResponse.json(updated);
  }

  // ── APPROVE / EXECUTE ─────────────────────────────────────────────────────
  if (action === "APPROVE" || action === "EXECUTE") {
    const expectedStatus = ROLE_PENDING_STATUS[role];
    if (!expectedStatus) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (record.status !== expectedStatus) {
      return NextResponse.json({ error: `Record is not in ${expectedStatus} status` }, { status: 400 });
    }

    const nextStatus = NEXT_STATUS[role];
    const level = ROLE_LEVEL[role];

    await prisma.$transaction([
      prisma.masterDataApprovalStep.create({
        data: { recordId: params.id, level, role, action: "APPROVED", actorId: userId, comments: comments || null },
      }),
      prisma.customerMasterRecord.update({
        where: { id: params.id },
        data: {
          status: nextStatus,
          ...(nextStatus === "EXECUTED" ? { executedAt: new Date() } : {}),
        },
      }),
    ]);

    return NextResponse.json({ ok: true, nextStatus });
  }

  // ── REJECT ────────────────────────────────────────────────────────────────
  if (action === "REJECT") {
    const expectedStatus = ROLE_PENDING_STATUS[role];
    if (!expectedStatus) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (record.status !== expectedStatus) {
      return NextResponse.json({ error: `Record is not in ${expectedStatus} status` }, { status: 400 });
    }
    if (!comments?.trim()) return NextResponse.json({ error: "Rejection reason required" }, { status: 400 });

    const level = ROLE_LEVEL[role];

    await prisma.$transaction([
      prisma.masterDataApprovalStep.create({
        data: { recordId: params.id, level, role, action: "REJECTED", actorId: userId, comments },
      }),
      prisma.customerMasterRecord.update({
        where: { id: params.id },
        data: { status: "REJECTED", rejectionReason: comments },
      }),
    ]);

    return NextResponse.json({ ok: true, nextStatus: "REJECTED" });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
