import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import {
  Cpu, Users, Clock, CheckCircle2, AlertCircle, XCircle,
  ArrowRight, LogOut,
} from "lucide-react";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [total, pending, inReview, approved, rejected] = await Promise.all([
    prisma.customer.count(),
    prisma.customer.count({ where: { status: "PENDING" } }),
    prisma.customer.count({ where: { status: "IN_REVIEW" } }),
    prisma.customer.count({ where: { status: "APPROVED" } }),
    prisma.customer.count({ where: { status: "REJECTED" } }),
  ]);

  const recent = await prisma.customer.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } } },
  });

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-800",
      IN_REVIEW: "bg-blue-100 text-blue-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
    };
    return map[status] ?? "bg-gray-100 text-gray-800";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-bold text-gray-900">ChipWorks</span>
            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{session.user.email}</span>
            <Link href="/api/auth/signout" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
              <LogOut className="h-4 w-4" /> Sign out
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500">Manage customer onboarding applications</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Total Customers", value: total, icon: Users, color: "text-gray-600", bg: "bg-gray-100" },
            { label: "Pending Review", value: pending, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "In Review", value: inReview, icon: AlertCircle, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Approved", value: approved, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
            { label: "Rejected", value: rejected, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-5">
              <div className={`mb-3 inline-flex rounded-lg p-2 ${bg}`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>

        {/* Recent customers */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b px-6 py-4">
            <h2 className="font-semibold text-gray-800">Recent Customers</h2>
            <Link href="/admin/customers" className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-6 py-3 text-left">Company</th>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-left">Country</th>
                <th className="px-6 py-3 text-left">Tech Node</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recent.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">
                    {c.companyName ?? <span className="text-gray-400 italic">Not set</span>}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{c.user.email}</td>
                  <td className="px-6 py-4 text-gray-600">{c.country ?? "—"}</td>
                  <td className="px-6 py-4 text-gray-600">{c.technologyNode ?? "—"}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge(c.status)}`}>
                      {c.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/admin/customers/${c.id}`} className="text-blue-600 hover:underline">
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
