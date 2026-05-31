"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { productInterestSchema, type ProductInterestInput } from "@/lib/validations";
import { PRODUCT_CATEGORIES, QUARTERS, REVENUE_RANGES } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function StepProductInterest({
  customer,
}: {
  customer: Record<string, unknown>;
  step: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const existingCategories = customer.productCategories
    ? JSON.parse(customer.productCategories as string)
    : [];

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ProductInterestInput>({
    resolver: zodResolver(productInterestSchema),
    defaultValues: {
      productCategories: existingCategories,
      targetQuarter: (customer.targetQuarter as string) ?? "",
      estimatedRevenue: (customer.estimatedRevenue as string) ?? "",
      notes: (customer.notes as string) ?? "",
    },
  });

  const onSubmit = async (data: ProductInterestInput) => {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        step: 4,
        ...data,
        productCategories: JSON.stringify(data.productCategories),
      }),
    });
    router.push("/onboarding/5");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <p className="text-sm text-gray-500">
        Tell us which product categories you are interested in and your procurement timeline.
      </p>

      {/* Product categories multi-select */}
      <div>
        <label className="form-label">Product Categories of Interest *</label>
        <p className="mb-3 text-xs text-gray-500">Select all that apply</p>
        <Controller
          name="productCategories"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PRODUCT_CATEGORIES.map((cat) => {
                const selected = field.value.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? field.value.filter((v: string) => v !== cat)
                        : [...field.value, cat];
                      field.onChange(next);
                    }}
                    className={cn(
                      "rounded-lg border-2 px-3 py-3 text-sm font-medium text-left transition-colors",
                      selected
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        />
        {errors.productCategories && (
          <p className="mt-2 text-xs text-red-600">{errors.productCategories.message}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="form-label">Target Production Start *</label>
          <select {...register("targetQuarter")} className="form-input">
            <option value="">Select quarter…</option>
            {QUARTERS.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
          {errors.targetQuarter && <p className="mt-1 text-xs text-red-600">{errors.targetQuarter.message}</p>}
        </div>

        <div>
          <label className="form-label">Estimated Annual Revenue Potential *</label>
          <select {...register("estimatedRevenue")} className="form-input">
            <option value="">Select range…</option>
            {REVENUE_RANGES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          {errors.estimatedRevenue && <p className="mt-1 text-xs text-red-600">{errors.estimatedRevenue.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Additional Notes (optional)</label>
          <textarea
            {...register("notes")}
            rows={3}
            className="form-input resize-none"
            placeholder="Any specific requirements, design concerns, or questions for our team…"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={() => router.push("/onboarding/3")} className="btn-secondary">
          ← Back
        </button>
        <button type="submit" disabled={loading} className="btn-primary px-8">
          {loading ? "Saving…" : "Continue to SAP Profile →"}
        </button>
      </div>
    </form>
  );
}
