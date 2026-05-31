import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus, ArrowRight, Clock } from "lucide-react";
import { ROLE_LABELS, MD_STATUS_CONFIG, ROLE_PENDING_STATUS } from "@/lib/utils";
import { cn } from "@/lib/utils";

function fmt(d: Date | string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function MasterDataQueuePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const { role, id: userId } = session.user;

  let where = {};
  if (role === "REQUESTOR") {
    where = { submittedById: userId };
  } else if (role !== "ADMIN") {
    const pending = ROLE_PENDING_STATUS[role];
    where = pending ? { status: pending } : { id: "none" };
  }

  const records = await prisma.customerMasterRecord.findMany({
    where,
    include: { submittedBy: { select: { name: true, email: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const queueTitle = role === "REQUESTOR" ? "My Requests"
    : role === "ADMIN" ? "All Records"
    : `Pending ${ROLE_LABELS[role] ?? role} Action`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{queueTitle}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {records.length} record{records.length !== 1 ? "s" : ""}
            {role !== "REQUESTOR" && role !== "ADMIN" && " awaiting your action"}
          </p>
        </div>
        {role === "REQUESTOR" && (
          <Link href="/master-data/new" className="btn-primary flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Request
          </Link>
        )}
      </div>

      {records.length === 0 ? (
        <div className="card p-12 text-center">
          <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">
            {role === "REQUESTOR" ? "No requests yet." : "Nothing in your queue right now."}
          </p>
          {role === "REQUESTOR" && (
            <Link href="/master-data/new" className="btn-primary mt-4 inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> Create your first request
            </Link>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Company Name</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Account Group</th>
                {role !== "REQUESTOR" && (
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Requested By</th>
                )}
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Updated</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {records.map((r) => {
                const cfg = MD_STATUS_CONFIG[r.status] ?? MD_STATUS_CONFIG["DRAFT"];
                return (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-gray-900">{r.companyName}</td>
                    <td className="px-5 py-3.5 text-gray-500 font-mono text-xs">{r.accountGroup}</td>
                    {role !== "REQUESTOR" && (
                      <td className="px-5 py-3.5 text-gray-500">{r.submittedBy.name ?? r.submittedBy.email}</td>
                    )}
                    <td className="px-5 py-3.5">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", cfg.bg, cfg.color)}>
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{fmt(r.updatedAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/master-data/${r.id}`}
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium"
                      >
                        {["VALIDATOR","L1_APPROVER","L2_APPROVER","MDC"].includes(role) ? "Review" : "View"}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
