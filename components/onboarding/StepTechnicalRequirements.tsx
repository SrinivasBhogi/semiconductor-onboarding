"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { technicalRequirementsSchema, type TechnicalRequirementsInput } from "@/lib/validations";
import { TECHNOLOGY_NODES, DESIGN_TYPES, FAB_PROCESSES, APPLICATION_AREAS } from "@/lib/utils";

export default function StepTechnicalRequirements({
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
    formState: { errors },
  } = useForm<TechnicalRequirementsInput>({
    resolver: zodResolver(technicalRequirementsSchema),
    defaultValues: {
      technologyNode: (customer.technologyNode as string) ?? "",
      designType: (customer.designType as string) ?? "",
      annualWaferVolume: (customer.annualWaferVolume as string) ?? "",
      fabProcess: (customer.fabProcess as string) ?? "",
      applicationArea: (customer.applicationArea as string) ?? "",
    },
  });

  const onSubmit = async (data: TechnicalRequirementsInput) => {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: 2, ...data }),
    });
    router.push("/onboarding/3");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <p className="text-sm text-gray-500">
        Provide technical specifications so our engineering team can qualify your design requirements.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="form-label">Target Technology Node *</label>
          <select {...register("technologyNode")} className="form-input">
            <option value="">Select node…</option>
            {TECHNOLOGY_NODES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          {errors.technologyNode && <p className="mt-1 text-xs text-red-600">{errors.technologyNode.message}</p>}
        </div>

        <div>
          <label className="form-label">Design Type *</label>
          <select {...register("designType")} className="form-input">
            <option value="">Select type…</option>
            {DESIGN_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {errors.designType && <p className="mt-1 text-xs text-red-600">{errors.designType.message}</p>}
        </div>

        <div>
          <label className="form-label">Annual Wafer Volume (wafers/year) *</label>
          <input
            {...register("annualWaferVolume")}
            type="number"
            min="0"
            className="form-input"
            placeholder="e.g. 5000"
          />
          {errors.annualWaferVolume && <p className="mt-1 text-xs text-red-600">{errors.annualWaferVolume.message}</p>}
        </div>

        <div>
          <label className="form-label">Fab Process *</label>
          <select {...register("fabProcess")} className="form-input">
            <option value="">Select process…</option>
            {FAB_PROCESSES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          {errors.fabProcess && <p className="mt-1 text-xs text-red-600">{errors.fabProcess.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Primary Application Area *</label>
          <select {...register("applicationArea")} className="form-input">
            <option value="">Select application…</option>
            {APPLICATION_AREAS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          {errors.applicationArea && <p className="mt-1 text-xs text-red-600">{errors.applicationArea.message}</p>}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={() => router.push("/onboarding/1")} className="btn-secondary">
          ← Back
        </button>
        <button type="submit" disabled={loading} className="btn-primary px-8">
          {loading ? "Saving…" : "Continue to Compliance →"}
        </button>
      </div>
    </form>
  );
}
