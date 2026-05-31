"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  Building2, Cpu, ShieldCheck, Package, Database, CheckCircle2, Edit2, Send,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  step: number;
  rows: { label: string; value?: string | boolean | null }[];
}

function ReviewSection({ icon, title, step, rows }: SectionProps) {
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between bg-gray-50 px-5 py-3 border-b">
        <div className="flex items-center gap-2 font-semibold text-gray-800">
          {icon}
          {title}
        </div>
        <Link href={`/onboarding/${step}`} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
          <Edit2 className="h-3 w-3" /> Edit
        </Link>
      </div>
      <div className="divide-y divide-gray-100">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-start gap-4 px-5 py-3">
            <span className="min-w-[160px] text-xs text-gray-500">{label}</span>
            <span className="text-sm text-gray-800 font-medium">
              {value === true
                ? "✓ Yes"
                : value === false
                ? "✗ No"
                : value || <span className="text-gray-400 italic">Not provided</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StepReview({
  customer,
}: {
  customer: Record<string, unknown>;
  step: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const completedSteps = (customer.completedSteps as number) ?? 0;
  const allDone = (completedSteps & 31) === 31; // Steps 1-5 all complete

  const categories = customer.productCategories
    ? JSON.parse(customer.productCategories as string).join(", ")
    : null;

  const handleSubmit = async () => {
    setLoading(true);
    const res = await fetch("/api/onboarding", { method: "POST" });
    if (res.ok) {
      setSubmitted(true);
      setTimeout(() => router.push("/dashboard"), 2000);
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="py-12 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-green-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
        <p className="text-gray-500">Redirecting to your dashboard…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">
        Review all information before submitting. Use the edit links to make changes.
      </p>

      {!allDone && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          ⚠️ Please complete all steps before submitting. Missing steps:{" "}
          {[1, 2, 3, 4, 5]
            .filter((s) => (completedSteps & (1 << (s - 1))) === 0)
            .map((s) => `Step ${s}`)
            .join(", ")}
        </div>
      )}

      <ReviewSection
        icon={<Building2 className="h-4 w-4 text-blue-600" />}
        title="Company Profile"
        step={1}
        rows={[
          { label: "Company Name", value: customer.companyName as string },
          { label: "Website", value: customer.website as string },
          { label: "Country", value: customer.country as string },
          { label: "Address", value: customer.address as string },
          { label: "Primary Contact", value: customer.primaryContact as string },
          { label: "Phone", value: customer.phone as string },
          { label: "Employees", value: customer.employeeCount as string },
        ]}
      />

      <ReviewSection
        icon={<Cpu className="h-4 w-4 text-cyan-600" />}
        title="Technical Requirements"
        step={2}
        rows={[
          { label: "Technology Node", value: customer.technologyNode as string },
          { label: "Design Type", value: customer.designType as string },
          { label: "Annual Wafer Volume", value: customer.annualWaferVolume ? `${customer.annualWaferVolume} wafers/yr` : null },
          { label: "Fab Process", value: customer.fabProcess as string },
          { label: "Application Area", value: customer.applicationArea as string },
        ]}
      />

      <ReviewSection
        icon={<ShieldCheck className="h-4 w-4 text-green-600" />}
        title="Compliance & Legal"
        step={3}
        rows={[
          { label: "NDA Signed", value: customer.ndaSigned as boolean },
          { label: "Export Control", value: customer.exportControl as string },
          { label: "HTS Code", value: customer.htsCode as string },
          { label: "End-Use Application", value: customer.endUseApp as string },
        ]}
      />

      <ReviewSection
        icon={<Package className="h-4 w-4 text-purple-600" />}
        title="Product Interest"
        step={4}
        rows={[
          { label: "Product Categories", value: categories },
          { label: "Target Quarter", value: customer.targetQuarter as string },
          { label: "Revenue Potential", value: customer.estimatedRevenue as string },
          { label: "Notes", value: customer.notes as string },
        ]}
      />

      <ReviewSection
        icon={<Database className="h-4 w-4 text-orange-600" />}
        title="SAP General Data"
        step={5}
        rows={[
          { label: "Account Group (KTOKD)", value: customer.sapAccountGroup as string },
          { label: "Customer Class (KUKLA)", value: customer.sapCustomerClass as string },
          { label: "Industry Key (BRSCH)", value: customer.sapIndustry as string },
          { label: "Language (SPRAS)", value: customer.sapLanguage as string },
          { label: "Currency (WAERS)", value: customer.sapCurrency as string },
          { label: "Search Term 1 (MCOD1)", value: customer.sapSearchTerm1 as string },
          { label: "Tax Number 1 (STCD1)", value: customer.sapTaxNumber1 as string },
          { label: "VAT Reg. No. (STCEG)", value: customer.sapVatRegNumber as string },
          { label: "Street (STRAS)", value: [customer.sapHouseNumber, customer.sapStreet].filter(Boolean).join(" ") || null },
          { label: "City / Postal / Region", value: [customer.sapCity, customer.sapPostalCode, customer.sapRegion].filter(Boolean).join(", ") || null },
        ]}
      />

      <div className="flex items-center justify-between pt-4 border-t">
        <button type="button" onClick={() => router.push("/onboarding/5")} className="btn-secondary">
          ← Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !allDone}
          className={cn(
            "btn-primary gap-2 px-8",
            !allDone && "opacity-50 cursor-not-allowed"
          )}
        >
          <Send className="h-4 w-4" />
          {loading ? "Submitting…" : "Submit Application"}
        </button>
      </div>
    </div>
  );
}
