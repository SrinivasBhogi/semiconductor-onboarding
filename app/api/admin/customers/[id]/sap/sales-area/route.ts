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
    salesOrg, distributionChannel, division, customerGroup,
    salesDistrict, salesOffice, salesGroup, currency, paymentTerms,
    incoterms1, incoterms2, shippingConditions, deliveryPriority,
    priceGroup, priceList, orderProbability, rebate,
  } = body;

  const data = {
    salesOrg: salesOrg ?? "",
    distributionChannel: distributionChannel ?? "",
    division: division ?? "",
    customerGroup: customerGroup ?? null,
    salesDistrict: salesDistrict ?? null,
    salesOffice: salesOffice ?? null,
    salesGroup: salesGroup ?? null,
    currency: currency ?? null,
    paymentTerms: paymentTerms ?? null,
    incoterms1: incoterms1 ?? null,
    incoterms2: incoterms2 ?? null,
    shippingConditions: shippingConditions ?? null,
    deliveryPriority: deliveryPriority ?? null,
    priceGroup: priceGroup ?? null,
    priceList: priceList ?? null,
    orderProbability: orderProbability ?? null,
    rebate: rebate ?? false,
  };

  const record = await prisma.sapSalesAreaData.upsert({
    where: { customerId: params.id },
    update: data,
    create: { customerId: params.id, ...data },
  });

  return NextResponse.json(record);
}
