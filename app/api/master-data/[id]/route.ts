import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const record = await prisma.customerMasterRecord.findUnique({
    where: { id: params.id },
    include: {
      submittedBy: { select: { id: true, name: true, email: true, role: true } },
      approvalSteps: {
        include: { actor: { select: { name: true, email: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { role, id: userId } = session.user;
  const isOwner = record.submittedById === userId;
  const isAdmin = role === "ADMIN";
  if (!isOwner && !isAdmin && !["VALIDATOR","L1_APPROVER","L2_APPROVER","MDC"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(record);
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const record = await prisma.customerMasterRecord.findUnique({ where: { id: params.id } });
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = record.submittedById === session.user.id;
  if (!isOwner || !["DRAFT","REJECTED"].includes(record.status)) {
    return NextResponse.json({ error: "Cannot edit this record" }, { status: 403 });
  }

  const body = await req.json();
  const { saveDraft, ...fields } = body;

  const updated = await prisma.customerMasterRecord.update({
    where: { id: params.id },
    data: {
      status: saveDraft ? "DRAFT" : "PENDING_VALIDATION",
      submittedAt: saveDraft ? record.submittedAt : new Date(),
      rejectionReason: null,
      companyName:  fields.companyName  ?? record.companyName,
      accountGroup: fields.accountGroup ?? record.accountGroup,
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

  return NextResponse.json(updated);
}
