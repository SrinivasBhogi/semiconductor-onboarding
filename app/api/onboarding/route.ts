import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
  });

  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(customer);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { step, ...data } = body;

    const stepBit = 1 << (step - 1);

    const existing = await prisma.customer.findUnique({
      where: { userId: session.user.id },
      select: { completedSteps: true },
    });

    const currentSteps = existing?.completedSteps ?? 0;
    const newCompletedSteps = currentSteps | stepBit;

    const updated = await prisma.customer.update({
      where: { userId: session.user.id },
      data: {
        ...data,
        completedSteps: newCompletedSteps,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
  });

  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (customer.completedSteps < 31) {
    return NextResponse.json({ error: "Complete all steps first" }, { status: 400 });
  }

  const updated = await prisma.customer.update({
    where: { userId: session.user.id },
    data: { submittedAt: new Date(), status: "PENDING" },
  });

  return NextResponse.json(updated);
}
