import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const {
    companyCode, reconciliationAccount, sortKey, paymentTerms,
    dunningProcedure, dunningBlock, paymentBlock, creditControlArea,
    creditLimit, riskCategory, headOfficeAccount, interestIndicator,
  } = body;

  const data = {
    companyCode: companyCode ?? "",
    reconciliationAccount: reconciliationAccount ?? null,
    sortKey: sortKey ?? null,
    paymentTerms: paymentTerms ?? null,
    dunningProcedure: dunningProcedure ?? null,
    dunningBlock: dunningBlock ?? null,
    paymentBlock: paymentBlock ?? null,
    creditControlArea: creditControlArea ?? null,
    creditLimit: creditLimit ?? null,
    riskCategory: riskCategory ?? null,
    headOfficeAccount: headOfficeAccount ?? null,
    interestIndicator: interestIndicator ?? null,
  };

  const record = await prisma.sapCompanyCodeData.upsert({
    where: { customerId: params.id },
    update: data,
    create: { customerId: params.id, ...data },
  });

  return NextResponse.json(record);
}
