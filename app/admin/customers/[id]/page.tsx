import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Cpu, ArrowLeft, LogOut } from "lucide-react";
import AdminCustomerActions from "@/components/admin/AdminCustomerActions";
import SapMasterDataPanel from "@/components/admin/SapMasterDataPanel";

export default async function CustomerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const customer = await prisma.customer.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { email: true } },
      sapCompanyCode: true,
      sapSalesArea: true,
    },
  });

  if (!customer) notFound();

  const categories = customer.productCategories
    ? JSON.parse(customer.productCategories)
    : [];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-800",
      IN_REVIEW: "bg-blue-100 text-blue-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
    };
    return map[status] ?? "bg-gray-100 text-gray-800";
  };

  const InfoRow = ({ label, value }: { label: string; value?: string | boolean | null }) => (
    <div className="flex items-start gap-4 py-2.5 border-b border-gray-100 last:border-0">
      <span className="w-44 flex-shrink-0 text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800">
        {value === true ? "✓ Yes" : value === false ? "✗ No" : value ?? <span className="text-gray-400 italic">—</span>}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-bold text-gray-900">ChipWorks</span>
            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">Admin</span>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <LogOut className="h-4 w-4" /> Sign out
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/admin/customers" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="h-4 w-4" /> All Customers
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-xl font-bold text-gray-900">
            {customer.companyName ?? "Customer Detail"}
          </h1>
          <span className={`rounded-full px-3 py-0.5 text-sm font-semibold ${statusBadge(customer.status)}`}>
            {customer.status.replace("_", " ")}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Customer Details */}
          <div className="lg:col-span-2 space-y-5">
            {/* Company Profile */}
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-gray-800 text-sm uppercase tracking-wide text-gray-500">Company Profile</h2>
              <InfoRow label="Company Name" value={customer.companyName} />
              <InfoRow label="Website" value={customer.website} />
              <InfoRow label="Country" value={customer.country} />
              <InfoRow label="Address" value={customer.address} />
              <InfoRow label="Primary Contact" value={customer.primaryContact} />
              <InfoRow label="Phone" value={customer.phone} />
              <InfoRow label="Employees" value={customer.employeeCount} />
              <InfoRow label="Account Email" value={customer.user.email} />
            </div>

            {/* Technical Requirements */}
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">Technical Requirements</h2>
              <InfoRow label="Technology Node" value={customer.technologyNode} />
              <InfoRow label="Design Type" value={customer.designType} />
              <InfoRow label="Annual Wafer Volume" value={customer.annualWaferVolume ? `${customer.annualWaferVolume} wafers/yr` : null} />
              <InfoRow label="Fab Process" value={customer.fabProcess} />
              <InfoRow label="Application Area" value={customer.applicationArea} />
            </div>

            {/* Compliance */}
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">Compliance & Legal</h2>
              <InfoRow label="NDA Signed" value={customer.ndaSigned} />
              <InfoRow label="NDA Date" value={customer.ndaSignedAt} />
              <InfoRow label="Export Control" value={customer.exportControl} />
              <InfoRow label="HTS Code" value={customer.htsCode} />
              <InfoRow label="End-Use Application" value={customer.endUseApp} />
            </div>

            {/* Product Interest */}
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">Product Interest</h2>
              <InfoRow label="Product Categories" value={categories.join(", ") || null} />
              <InfoRow label="Target Quarter" value={customer.targetQuarter} />
              <InfoRow label="Revenue Potential" value={customer.estimatedRevenue} />
              <InfoRow label="Notes" value={customer.notes} />
            </div>

            {/* SAP General Data */}
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">SAP General Data (KNA1)</h2>
              <InfoRow label="Account Group (KTOKD)" value={customer.sapAccountGroup} />
              <InfoRow label="Customer Class (KUKLA)" value={customer.sapCustomerClass} />
              <InfoRow label="Industry Key (BRSCH)" value={customer.sapIndustry} />
              <InfoRow label="Language (SPRAS)" value={customer.sapLanguage} />
              <InfoRow label="Currency (WAERS)" value={customer.sapCurrency} />
              <InfoRow label="Search Term 1 (MCOD1)" value={customer.sapSearchTerm1} />
              <InfoRow label="Search Term 2 (MCOD2)" value={customer.sapSearchTerm2} />
              <InfoRow label="Tax Number 1 (STCD1)" value={customer.sapTaxNumber1} />
              <InfoRow label="VAT Reg. No. (STCEG)" value={customer.sapVatRegNumber} />
              <InfoRow label="Tax Jurisdiction" value={customer.sapTaxJurisdiction} />
              <InfoRow label="Street (STRAS)" value={[customer.sapHouseNumber, customer.sapStreet].filter(Boolean).join(" ") || null} />
              <InfoRow label="City (ORT01)" value={customer.sapCity} />
              <InfoRow label="Postal Code (PSTLZ)" value={customer.sapPostalCode} />
              <InfoRow label="Region (REGIO)" value={customer.sapRegion} />
              <InfoRow label="P.O. Box (PFACH)" value={customer.sapPoBox} />
            </div>
          </div>

          {/* Right: Actions + SAP Master Data */}
          <div className="space-y-5">
            <AdminCustomerActions customer={{
              id: customer.id,
              status: customer.status,
              assignedFAE: customer.assignedFAE,
              adminNotes: customer.adminNotes,
              submittedAt: customer.submittedAt?.toISOString() ?? null,
              approvedAt: customer.approvedAt?.toISOString() ?? null,
            }} />

            <div className="card p-5">
              <h2 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">
                SAP Master Data Entry
              </h2>
              <SapMasterDataPanel
                customerId={customer.id}
                sapCompanyCode={customer.sapCompanyCode ? {
                  companyCode: customer.sapCompanyCode.companyCode,
                  reconciliationAccount: customer.sapCompanyCode.reconciliationAccount ?? "",
                  sortKey: customer.sapCompanyCode.sortKey ?? "",
                  paymentTerms: customer.sapCompanyCode.paymentTerms ?? "",
                  dunningProcedure: customer.sapCompanyCode.dunningProcedure ?? "",
                  dunningBlock: customer.sapCompanyCode.dunningBlock ?? "",
                  paymentBlock: customer.sapCompanyCode.paymentBlock ?? "",
                  creditControlArea: customer.sapCompanyCode.creditControlArea ?? "",
                  creditLimit: customer.sapCompanyCode.creditLimit ?? "",
                  riskCategory: customer.sapCompanyCode.riskCategory ?? "",
                  headOfficeAccount: customer.sapCompanyCode.headOfficeAccount ?? "",
                  interestIndicator: customer.sapCompanyCode.interestIndicator ?? "",
                } : null}
                sapSalesArea={customer.sapSalesArea ? {
                  salesOrg: customer.sapSalesArea.salesOrg,
                  distributionChannel: customer.sapSalesArea.distributionChannel,
                  division: customer.sapSalesArea.division,
                  customerGroup: customer.sapSalesArea.customerGroup ?? "",
                  salesDistrict: customer.sapSalesArea.salesDistrict ?? "",
                  salesOffice: customer.sapSalesArea.salesOffice ?? "",
                  salesGroup: customer.sapSalesArea.salesGroup ?? "",
                  currency: customer.sapSalesArea.currency ?? "",
                  paymentTerms: customer.sapSalesArea.paymentTerms ?? "",
                  incoterms1: customer.sapSalesArea.incoterms1 ?? "",
                  incoterms2: customer.sapSalesArea.incoterms2 ?? "",
                  shippingConditions: customer.sapSalesArea.shippingConditions ?? "",
                  deliveryPriority: customer.sapSalesArea.deliveryPriority ?? "",
                  priceGroup: customer.sapSalesArea.priceGroup ?? "",
                  priceList: customer.sapSalesArea.priceList ?? "",
                  orderProbability: customer.sapSalesArea.orderProbability ?? "",
                  rebate: customer.sapSalesArea.rebate,
                } : null}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
