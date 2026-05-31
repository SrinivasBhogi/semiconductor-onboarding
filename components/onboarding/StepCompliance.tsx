"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { complianceSchema, type ComplianceInput } from "@/lib/validations";
import { EXPORT_CONTROLS } from "@/lib/utils";
import { ShieldCheck, AlertTriangle } from "lucide-react";

export default function StepCompliance({
  customer,
}: {
  customer: Record<string, unknown>;
  step: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ComplianceInput>({
    resolver: zodResolver(complianceSchema),
    defaultValues: {
      ndaSigned: (customer.ndaSigned as boolean) ?? false,
      exportControl: (customer.exportControl as string) ?? "",
      endUseApp: (customer.endUseApp as string) ?? "",
      htsCode: (customer.htsCode as string) ?? "",
    },
  });

  const ndaSigned = watch("ndaSigned");

  const onSubmit = async (data: ComplianceInput) => {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        step: 3,
        ...data,
        ndaSignedAt: data.ndaSigned ? new Date().toISOString() : null,
      }),
    });
    router.push("/onboarding/4");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <p className="text-sm text-gray-500">
        Compliance information is required for all customers under applicable export regulations.
      </p>

      {/* NDA Section */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-blue-900">Non-Disclosure Agreement</h3>
        </div>
        <p className="mb-4 text-sm text-blue-800">
          By checking the box below, you acknowledge that you have read and agree to ChipWorks&apos;
          standard Mutual Non-Disclosure Agreement. This agreement is effective immediately upon
          acceptance and governs all confidential information exchanged between your organization
          and ChipWorks Inc.
        </p>
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="ndaSigned"
            {...register("ndaSigned")}
            className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
          />
          <label htmlFor="ndaSigned" className="text-sm font-medium text-blue-900 cursor-pointer">
            I acknowledge and accept the ChipWorks Mutual NDA on behalf of my organization.
            I confirm I have authority to bind my organization to this agreement.
          </label>
        </div>
        {errors.ndaSigned && (
          <p className="mt-2 text-xs text-red-600">{errors.ndaSigned.message}</p>
        )}
        {ndaSigned && (
          <p className="mt-2 text-xs text-green-700">
            ✓ NDA acknowledged at {new Date().toLocaleString()}
          </p>
        )}
      </div>

      {/* Export Control */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <h3 className="font-semibold text-amber-900">Export Control Classification</h3>
        </div>
        <p className="mb-4 text-sm text-amber-800">
          Select the export control classification applicable to your intended use of our products.
          Contact our compliance team if you need guidance.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label">ECCN / Export Control Number *</label>
            <select {...register("exportControl")} className="form-input">
              <option value="">Select classification…</option>
              {EXPORT_CONTROLS.map((ec) => (
                <option key={ec} value={ec}>{ec}</option>
              ))}
            </select>
            {errors.exportControl && <p className="mt-1 text-xs text-red-600">{errors.exportControl.message}</p>}
          </div>
          <div>
            <label className="form-label">HTS Code (optional)</label>
            <input
              {...register("htsCode")}
              className="form-input"
              placeholder="e.g. 8542.31.0001"
            />
          </div>
        </div>
      </div>

      {/* End Use */}
      <div>
        <label className="form-label">End-Use Application Declaration *</label>
        <p className="mb-2 text-xs text-gray-500">
          Describe the final application or product in which our semiconductor components will be incorporated.
          This information is required under EAR Part 748.
        </p>
        <textarea
          {...register("endUseApp")}
          rows={4}
          className="form-input resize-none"
          placeholder="e.g. Our products will be incorporated into automotive-grade battery management systems for electric vehicles sold in the EU market..."
        />
        {errors.endUseApp && <p className="mt-1 text-xs text-red-600">{errors.endUseApp.message}</p>}
      </div>

      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={() => router.push("/onboarding/2")} className="btn-secondary">
          ← Back
        </button>
        <button type="submit" disabled={loading} className="btn-primary px-8">
          {loading ? "Saving…" : "Continue to Product Interest →"}
        </button>
      </div>
    </form>
  );
}
