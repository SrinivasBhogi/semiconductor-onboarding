import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Cpu, LogOut, Plus, List } from "lucide-react";
import { ROLE_LABELS, ROLE_COLORS } from "@/lib/utils";
import { cn } from "@/lib/utils";

const ALLOWED = ["REQUESTOR","VALIDATOR","L1_APPROVER","L2_APPROVER","MDC","ADMIN"];

export default async function MasterDataLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");
  if (!ALLOWED.includes(session.user.role)) redirect("/dashboard");

  const role = session.user.role;
  const roleLabel = ROLE_LABELS[role] ?? role;
  const roleColor = ROLE_COLORS[role] ?? "bg-gray-100 text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-6 py-3 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/master-data" className="flex items-center gap-2">
              <Cpu className="h-6 w-6 text-blue-600" />
              <span className="text-lg font-bold text-gray-900">ChipWorks</span>
            </Link>
            <span className="text-gray-300">|</span>
            <span className="text-sm text-gray-600 font-medium">Customer Master Data</span>
          </div>

          <nav className="flex items-center gap-4">
            <Link href="/master-data" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
              <List className="h-4 w-4" /> Queue
            </Link>
            {role === "REQUESTOR" && (
              <Link href="/master-data/new" className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700">
                <Plus className="h-4 w-4" /> New Request
              </Link>
            )}
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", roleColor)}>
              {roleLabel}
            </span>
            <Link href="/api/auth/signout" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
              <LogOut className="h-4 w-4" /> Sign out
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
