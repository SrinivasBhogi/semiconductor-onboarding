import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Cpu, ArrowLeft, LogOut } from "lucide-react";

export default async function CustomersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const customers = await prisma.customer.findMany({
    include: { user: { select: { email: true } } },
    orderBy: { createdAt: "desc" },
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
          <Link href="/api/auth/signout" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <LogOut className="h-4 w-4" /> Sign out
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/admin" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="h-4 w-4" /> Admin Home
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-2xl font-bold text-gray-900">All Customers</h1>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b px-6 py-4">
            <p className="text-sm text-gray-500">{customers.length} total customers</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 text-left">Company</th>
                  <th className="px-5 py-3 text-left">Email</th>
                  <th className="px-5 py-3 text-left">Country</th>
                  <th className="px-5 py-3 text-left">Tech Node</th>
                  <th className="px-5 py-3 text-left">Application</th>
                  <th className="px-5 py-3 text-left">Progress</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Submitted</th>
                  <th className="px-5 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customers.map((c) => {
                  const stepsComplete = [1, 2, 3, 4].filter(
                    (s) => (c.completedSteps & (1 << (s - 1))) !== 0
                  ).length;

                  return (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {c.companyName ?? <span className="text-gray-400 italic">—</span>}
                      </td>
                      <td className="px-5 py-4 text-gray-600">{c.user.email}</td>
                      <td className="px-5 py-4 text-gray-600">{c.country ?? "—"}</td>
                      <td className="px-5 py-4 text-gray-600">{c.technologyNode ?? "—"}</td>
                      <td className="px-5 py-4 text-gray-600">{c.applicationArea ?? "—"}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full rounded-full bg-blue-500"
                              style={{ width: `${(stepsComplete / 4) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{stepsComplete}/4</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusBadge(c.status)}`}>
                          {c.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-500 text-xs">
                        {c.submittedAt
                          ? new Date(c.submittedAt).toLocaleDateString()
                          : "Not submitted"}
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/customers/${c.id}`}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          Review →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
