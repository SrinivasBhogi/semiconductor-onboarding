import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ROLE_PENDING_STATUS } from "@/lib/utils";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { role, id: userId } = session.user;

  let where = {};
  if (role === "REQUESTOR") {
    where = { submittedById: userId };
  } else if (role === "ADMIN") {
    where = {};
  } else {
    const pending = ROLE_PENDING_STATUS[role];
    where = pending ? { status: pending } : { id: "none" };
  }

  const records = await prisma.customerMasterRecord.findMany({
    where,
    include: {
      submittedBy: { select: { name: true, email: true } },
      approvalSteps: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(records);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "REQUESTOR") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { saveDraft, ...fields } = body;

  const record = await prisma.customerMasterRecord.create({
    data: {
      submittedById: session.user.id,
      status: saveDraft ? "DRAFT" : "PENDING_VALIDATION",
      submittedAt: saveDraft ? null : new Date(),
      companyName:  fields.companyName  ?? "",
      accountGroup: fields.accountGroup ?? "",
      searchTerm1:  fields.searchTerm1  || null,
      searchTerm2:  fields.searchTerm2  || null,
      language:     fields.language     || null,
      currency:     fields.currency     || null,
      industry:     fields.industry     || null,
      customerClass:fields.customerClass|| null,
      taxNumber1:   fields.taxNumber1   || null,
      vatRegNumber: fields.vatRegNumber || null,
      taxJurisdiction: fields.taxJurisdiction || null,
      street:       fields.street       || null,
      houseNumber:  fields.houseNumber  || null,
      city:         fields.city         || null,
      postalCode:   fields.postalCode   || null,
      region:       fields.region       || null,
      country:      fields.country      || null,
      phone:        fields.phone        || null,
      email:        fields.email        || null,
      companyCode:           fields.companyCode           || null,
      reconciliationAccount: fields.reconciliationAccount || null,
      sortKey:               fields.sortKey               || null,
      paymentTermsCC:        fields.paymentTermsCC        || null,
      dunningProcedure:      fields.dunningProcedure      || null,
      creditControlArea:     fields.creditControlArea     || null,
      creditLimit:           fields.creditLimit           || null,
      riskCategory:          fields.riskCategory          || null,
      salesOrg:           fields.salesOrg           || null,
      distributionChannel:fields.distributionChannel || null,
      division:           fields.division           || null,
      customerGroup:      fields.customerGroup      || null,
      salesAreaCurrency:  fields.salesAreaCurrency  || null,
      paymentTermsSA:     fields.paymentTermsSA     || null,
      incoterms1:         fields.incoterms1         || null,
      incoterms2:         fields.incoterms2         || null,
      shippingConditions: fields.shippingConditions || null,
      deliveryPriority:   fields.deliveryPriority   || null,
    },
  });

  return NextResponse.json(record, { status: 201 });
}
