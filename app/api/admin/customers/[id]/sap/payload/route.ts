import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

// Returns a BAPI_CUSTOMER_CREATEFROMDATA-compatible JSON payload for SAP RFC integration.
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
    include: {
      sapCompanyCode: true,
      sapSalesArea: true,
      user: { select: { email: true } },
    },
  });

  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const cc = customer.sapCompanyCode;
  const sa = customer.sapSalesArea;

  const payload = {
    bapi: "BAPI_CUSTOMER_CREATEFROMDATA",
    _meta: {
      generatedAt: new Date().toISOString(),
      customerId: customer.id,
      status: customer.status,
    },
    GENERAL_DATA: {
      NAME: customer.companyName ?? "",
      NAME_2: "",
      SORT1: customer.sapSearchTerm1 ?? "",
      SORT2: customer.sapSearchTerm2 ?? "",
      STREET: customer.sapStreet ?? "",
      HOUSE_NUM1: customer.sapHouseNumber ?? "",
      CITY1: customer.sapCity ?? "",
      POST_CODE1: customer.sapPostalCode ?? "",
      REGION: customer.sapRegion ?? "",
      COUNTRY: "",
      PO_BOX: customer.sapPoBox ?? "",
      LANGU: customer.sapLanguage ?? "",
      CURRENCY: customer.sapCurrency ?? "",
      INDUSTRY: customer.sapIndustry ?? "",
      KUKLA: customer.sapCustomerClass ?? "",
      KTOKD: customer.sapAccountGroup ?? "",
      STCD1: customer.sapTaxNumber1 ?? "",
      STCEG: customer.sapVatRegNumber ?? "",
      TAXJURCODE: customer.sapTaxJurisdiction ?? "",
      TEL1_NUMBR: customer.phone ?? "",
      SMTP_ADDR: customer.user.email,
    },
    COMPANY_DATA: cc
      ? {
          COMP_CODE: cc.companyCode,
          AKONT: cc.reconciliationAccount ?? "",
          ZUAWA: cc.sortKey ?? "",
          ZTERM: cc.paymentTerms ?? "",
          MAHNA: cc.dunningProcedure ?? "",
          MANSP: cc.dunningBlock ?? "",
          ZAHLS: cc.paymentBlock ?? "",
          KKBER: cc.creditControlArea ?? "",
          KLIMK: cc.creditLimit ?? "",
          VRISK: cc.riskCategory ?? "",
          KNRZE: cc.headOfficeAccount ?? "",
          ZINRT: cc.interestIndicator ?? "",
        }
      : null,
    SALES_DATA: sa
      ? {
          VKORG: sa.salesOrg,
          VTWEG: sa.distributionChannel,
          SPART: sa.division,
          KDGRP: sa.customerGroup ?? "",
          BZIRK: sa.salesDistrict ?? "",
          VKBUR: sa.salesOffice ?? "",
          VKGRP: sa.salesGroup ?? "",
          WAERS: sa.currency ?? "",
          ZTERM: sa.paymentTerms ?? "",
          INCO1: sa.incoterms1 ?? "",
          INCO2: sa.incoterms2 ?? "",
          VSBED: sa.shippingConditions ?? "",
          LPRIO: sa.deliveryPriority ?? "",
          KONDA: sa.priceGroup ?? "",
          PLTYP: sa.priceList ?? "",
          AWAHR: sa.orderProbability ?? "",
          BOKRE: sa.rebate ? "X" : "",
        }
      : null,
  };

  return NextResponse.json(payload);
}
