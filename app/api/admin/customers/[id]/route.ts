import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const customer = await prisma.customer.findUnique({
    where: { id: params.id },
    include: { user: { select: { email: true } } },
  });

  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(customer);
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { status, assignedFAE, adminNotes } = body;

  const data: Record<string, unknown> = {};
  if (status) data.status = status;
  if (assignedFAE !== undefined) data.assignedFAE = assignedFAE;
  if (adminNotes !== undefined) data.adminNotes = adminNotes;
  if (status === "APPROVED") data.approvedAt = new Date();

  const updated = await prisma.customer.update({
    where: { id: params.id },
    data,
    include: { user: { select: { email: true } } },
  });

  return NextResponse.json(updated);
}
