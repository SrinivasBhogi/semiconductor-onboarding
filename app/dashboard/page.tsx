import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import {
  Cpu, CheckCircle2, Clock, AlertCircle, XCircle,
  Building2, User2, Mail, Phone, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending Review",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    desc: "Your application has been submitted and is awaiting review by our team. You will be notified once reviewed.",
  },
  IN_REVIEW: {
    label: "Under Review",
    icon: AlertCircle,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    desc: "Our engineering and compliance team is actively reviewing your application. Typical review time is 24–48 hours.",
  },
  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
    desc: "Congratulations! Your onboarding is complete. Your dedicated FAE will be in touch shortly.",
  },
  REJECTED: {
    label: "Not Approved",
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    desc: "Unfortunately we are unable to proceed at this time. Please contact our sales team for more information.",
  },
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: { user: { select: { email: true } } },
  });

  if (!customer) redirect("/auth/login");

  const status = STATUS_CONFIG[customer.status as keyof typeof STATUS_CONFIG];
  const StatusIcon = status.icon;

  const completedCount = [1, 2, 3, 4, 5].filter(
    (s) => (customer.completedSteps & (1 << (s - 1))) !== 0
  ).length;

  const allStepsComplete = completedCount >= 5;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-bold text-gray-900">ChipWorks</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{customer.user.email}</span>
            <Link href="/api/auth/signout" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
              <LogOut className="h-4 w-4" /> Sign out
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome{customer.companyName ? `, ${customer.companyName}` : ""}
          </h1>
          <p className="text-gray-500">Customer Onboarding Dashboard</p>
        </div>

        {/* Status Banner */}
        <div className={cn("rounded-xl border p-6", status.bg, status.border)}>
          <div className="flex items-start gap-4">
            <StatusIcon className={cn("h-8 w-8 flex-shrink-0 mt-0.5", status.color)} />
            <div>
              <h2 className={cn("text-lg font-bold", status.color)}>
                Application Status: {status.label}
              </h2>
              <p className="mt-1 text-sm text-gray-700">{status.desc}</p>
              {customer.status === "APPROVED" && customer.assignedFAE && (
                <div className="mt-3 rounded-lg bg-white border border-green-200 p-3 text-sm">
                  <p className="font-semibold text-gray-800">Your dedicated FAE:</p>
                  <p className="text-gray-600">{customer.assignedFAE}</p>
                </div>
              )}
              {customer.status === "APPROVED" && customer.approvedAt && (
                <p className="mt-2 text-xs text-green-700">
                  Approved on {new Date(customer.approvedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Onboarding Progress */}
        {!customer.submittedAt && (
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">Onboarding Progress</h2>
            <div className="mb-4 h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${(completedCount / 5) * 100}%` }}
              />
            </div>
            <p className="mb-4 text-sm text-gray-600">
              {completedCount} of 5 steps completed (Step 6 is review)
            </p>
            {!allStepsComplete && (
              <Link href="/onboarding" className="btn-primary">
                Continue Onboarding
              </Link>
            )}
          </div>
        )}

        {/* Info Summary Cards */}
        {customer.companyName && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3 text-gray-500">
                <Building2 className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">Company</span>
              </div>
              <p className="font-semibold text-gray-800">{customer.companyName}</p>
              <p className="text-sm text-gray-500">{customer.country}</p>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3 text-gray-500">
                <User2 className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">Contact</span>
              </div>
              <p className="font-semibold text-gray-800">{customer.primaryContact}</p>
              <p className="text-sm text-gray-500">{customer.phone}</p>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3 text-gray-500">
                <Mail className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">Account Email</span>
              </div>
              <p className="font-semibold text-gray-800 break-all">{customer.user.email}</p>
              {customer.technologyNode && (
                <p className="text-sm text-gray-500">Target node: {customer.technologyNode}</p>
              )}
            </div>
          </div>
        )}

        {/* Admin Notes */}
        {customer.adminNotes && (
          <div className="card p-5 border-l-4 border-l-blue-500">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">Note from ChipWorks Team</p>
            <p className="text-sm text-gray-700">{customer.adminNotes}</p>
          </div>
        )}
      </main>
    </div>
  );
}
