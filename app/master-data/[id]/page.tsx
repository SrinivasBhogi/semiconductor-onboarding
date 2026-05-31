import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, Edit2 } from "lucide-react";
import ApprovalTimeline from "@/components/master-data/ApprovalTimeline";
import ApprovalActions from "@/components/master-data/ApprovalActions";
import { ROLE_PENDING_STATUS, MD_STATUS_CONFIG } from "@/lib/utils";
import { cn } from "@/lib/utils";

function InfoRow({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) {
  return (
    <div className="flex items-start gap-4 py-2 border-b border-gray-100 last:border-0">
      <span className="w-48 flex-shrink-0 text-xs text-gray-400">{label}</span>
      <span className={cn("text-sm text-gray-800 font-medium", mono && "font-mono text-xs")}>
        {value ?? <span className="text-gray-300 italic font-normal">—</span>}
      </span>
    </div>
  );
}

export default async function MasterDataDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const record = await prisma.customerMasterRecord.findUnique({
    where: { id: params.id },
    include: {
      submittedBy: { select: { id: true, name: true, email: true } },
      approvalSteps: {
        include: { actor: { select: { name: true, email: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!record) notFound();

  const { role, id: userId } = session.user;
  const isOwner = record.submittedById === userId;
  const isApprover = ["VALIDATOR","L1_APPROVER","L2_APPROVER","MDC"].includes(role);
  const canAct = isApprover && record.status === ROLE_PENDING_STATUS[role];
  const canEdit = isOwner && ["DRAFT","REJECTED"].includes(record.status);

  const cfg = MD_STATUS_CONFIG[record.status] ?? MD_STATUS_CONFIG["DRAFT"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link href="/master-data" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="h-4 w-4" /> Queue
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-xl font-bold text-gray-900">{record.companyName}</h1>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", cfg.bg, cfg.color)}>
            {cfg.label}
          </span>
        </div>
        {canEdit && (
          <Link href={`/master-data/${record.id}/edit`} className="btn-secondary flex items-center gap-1.5 text-sm">
            <Edit2 className="h-3.5 w-3.5" />
            {record.status === "REJECTED" ? "Edit & Resubmit" : "Edit Draft"}
          </Link>
        )}
      </div>

      {/* Rejection notice */}
      {record.status === "REJECTED" && record.rejectionReason && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="font-semibold">Rejected:</span> {record.rejectionReason}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Left: SAP Data ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* KNA1 */}
          <div className="card p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">General Data (KNA1)</h2>
            <InfoRow label="Company Name (NAME1)"    value={record.companyName} />
            <InfoRow label="Account Group (KTOKD)"   value={record.accountGroup} mono />
            <InfoRow label="Customer Class (KUKLA)"  value={record.customerClass} mono />
            <InfoRow label="Industry Key (BRSCH)"    value={record.industry} mono />
            <InfoRow label="Language (SPRAS)"        value={record.language} mono />
            <InfoRow label="Currency (WAERS)"        value={record.currency} mono />
            <InfoRow label="Search Term 1 (MCOD1)"   value={record.searchTerm1} mono />
            <InfoRow label="Search Term 2 (MCOD2)"   value={record.searchTerm2} mono />
            <InfoRow label="Tax Number 1 (STCD1)"    value={record.taxNumber1} />
            <InfoRow label="VAT Reg. No. (STCEG)"    value={record.vatRegNumber} />
            <InfoRow label="Tax Jurisdiction"         value={record.taxJurisdiction} mono />
            <InfoRow label="Street (STRAS)"           value={[record.houseNumber, record.street].filter(Boolean).join(" ")} />
            <InfoRow label="City (ORT01)"             value={record.city} />
            <InfoRow label="Postal Code (PSTLZ)"     value={record.postalCode} mono />
            <InfoRow label="Region (REGIO)"          value={record.region} mono />
            <InfoRow label="Country (LAND1)"         value={record.country} mono />
            <InfoRow label="Phone"                    value={record.phone} />
            <InfoRow label="Email"                    value={record.email} />
          </div>

          {/* KNB1 */}
          <div className="card p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Company Code Data (KNB1)</h2>
            <InfoRow label="Company Code (BUKRS)"          value={record.companyCode} mono />
            <InfoRow label="Reconciliation Account (AKONT)"value={record.reconciliationAccount} mono />
            <InfoRow label="Sort Key (ZUAWA)"              value={record.sortKey} mono />
            <InfoRow label="Payment Terms (ZTERM)"         value={record.paymentTermsCC} mono />
            <InfoRow label="Dunning Procedure (MAHNA)"     value={record.dunningProcedure} mono />
            <InfoRow label="Credit Control Area (KKBER)"   value={record.creditControlArea} mono />
            <InfoRow label="Credit Limit (KLIMK)"          value={record.creditLimit} />
            <InfoRow label="Risk Category (VRISK)"         value={record.riskCategory} mono />
          </div>

          {/* KNVV */}
          <div className="card p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Sales Area Data (KNVV)</h2>
            <InfoRow label="Sales Org (VKORG)"           value={record.salesOrg} mono />
            <InfoRow label="Distribution Channel (VTWEG)"value={record.distributionChannel} mono />
            <InfoRow label="Division (SPART)"            value={record.division} mono />
            <InfoRow label="Customer Group (KDGRP)"      value={record.customerGroup} mono />
            <InfoRow label="Currency (WAERS)"            value={record.salesAreaCurrency} mono />
            <InfoRow label="Payment Terms (ZTERM)"       value={record.paymentTermsSA} mono />
            <InfoRow label="Incoterms (INCO1)"           value={record.incoterms1} mono />
            <InfoRow label="Incoterms Location (INCO2)"  value={record.incoterms2} />
            <InfoRow label="Shipping Conditions (VSBED)" value={record.shippingConditions} mono />
            <InfoRow label="Delivery Priority (LPRIO)"   value={record.deliveryPriority} mono />
          </div>
        </div>

        {/* ── Right: Timeline + Actions ──────────────────────────────────── */}
        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-400">Approval Flow</h2>
            <ApprovalTimeline
              status={record.status}
              approvalSteps={record.approvalSteps.map(s => ({
                ...s,
                createdAt: s.createdAt.toISOString(),
                actor: { name: s.actor.name, email: s.actor.email },
              }))}
              submittedAt={record.submittedAt?.toISOString() ?? null}
              submittedBy={{ name: record.submittedBy.name, email: record.submittedBy.email }}
            />
          </div>

          {canAct && (
            <ApprovalActions
              recordId={record.id}
              userRole={role}
              recordStatus={record.status}
            />
          )}

          {/* Execution info */}
          {record.status === "EXECUTED" && record.executedAt && (
            <div className="card p-5 bg-green-50 border-green-200">
              <p className="text-sm font-semibold text-green-700">Executed in SAP</p>
              <p className="text-xs text-green-600 mt-1">
                {new Date(record.executedAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
