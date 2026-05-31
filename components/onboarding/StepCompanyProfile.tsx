"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { companyProfileSchema, type CompanyProfileInput } from "@/lib/validations";
import { EMPLOYEE_RANGES } from "@/lib/utils";

export default function StepCompanyProfile({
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
  } = useForm<CompanyProfileInput>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: {
      companyName: (customer.companyName as string) ?? "",
      website: (customer.website as string) ?? "",
      country: (customer.country as string) ?? "",
      address: (customer.address as string) ?? "",
      primaryContact: (customer.primaryContact as string) ?? "",
      phone: (customer.phone as string) ?? "",
      employeeCount: (customer.employeeCount as string) ?? "",
    },
  });

  const onSubmit = async (data: CompanyProfileInput) => {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: 1, ...data }),
    });
    router.push("/onboarding/2");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <p className="text-sm text-gray-500">
        Tell us about your company so we can set up your account correctly.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="form-label">Company Name *</label>
          <input {...register("companyName")} className="form-input" placeholder="Acme Semiconductor Inc." />
          {errors.companyName && <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>}
        </div>

        <div>
          <label className="form-label">Company Website</label>
          <input {...register("website")} className="form-input" placeholder="https://yourcompany.com" />
          {errors.website && <p className="mt-1 text-xs text-red-600">{errors.website.message}</p>}
        </div>

        <div>
          <label className="form-label">Country / Region *</label>
          <input {...register("country")} className="form-input" placeholder="United States" />
          {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Headquarters Address *</label>
          <input {...register("address")} className="form-input" placeholder="123 Silicon Ave, San Jose, CA 95110" />
          {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>}
        </div>

        <div>
          <label className="form-label">Primary Contact Name *</label>
          <input {...register("primaryContact")} className="form-input" placeholder="Jane Smith" />
          {errors.primaryContact && <p className="mt-1 text-xs text-red-600">{errors.primaryContact.message}</p>}
        </div>

        <div>
          <label className="form-label">Phone Number *</label>
          <input {...register("phone")} className="form-input" placeholder="+1-408-555-0100" />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="form-label">Number of Employees *</label>
          <select {...register("employeeCount")} className="form-input">
            <option value="">Select range…</option>
            {EMPLOYEE_RANGES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          {errors.employeeCount && <p className="mt-1 text-xs text-red-600">{errors.employeeCount.message}</p>}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary px-8">
          {loading ? "Saving…" : "Continue to Technical Requirements →"}
        </button>
      </div>
    </form>
  );
}
