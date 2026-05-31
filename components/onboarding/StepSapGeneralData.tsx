"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { sapGeneralDataSchema, type SapGeneralDataInput } from "@/lib/validations";
import {
  SAP_ACCOUNT_GROUPS,
  SAP_INDUSTRIES,
  SAP_CUSTOMER_CLASSES,
  SAP_LANGUAGES,
  SAP_CURRENCIES,
} from "@/lib/utils";

export default function StepSapGeneralData({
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
  } = useForm<SapGeneralDataInput>({
    resolver: zodResolver(sapGeneralDataSchema),
    defaultValues: {
      sapAccountGroup: (customer.sapAccountGroup as string) ?? "",
      sapSearchTerm1: (customer.sapSearchTerm1 as string) ?? "",
      sapSearchTerm2: (customer.sapSearchTerm2 as string) ?? "",
      sapLanguage: (customer.sapLanguage as string) ?? "",
      sapCurrency: (customer.sapCurrency as string) ?? "",
      sapIndustry: (customer.sapIndustry as string) ?? "",
      sapCustomerClass: (customer.sapCustomerClass as string) ?? "",
      sapTaxNumber1: (customer.sapTaxNumber1 as string) ?? "",
      sapVatRegNumber: (customer.sapVatRegNumber as string) ?? "",
      sapTaxJurisdiction: (customer.sapTaxJurisdiction as string) ?? "",
      sapStreet: (customer.sapStreet as string) ?? "",
      sapHouseNumber: (customer.sapHouseNumber as string) ?? "",
      sapCity: (customer.sapCity as string) ?? "",
      sapPostalCode: (customer.sapPostalCode as string) ?? "",
      sapRegion: (customer.sapRegion as string) ?? "",
      sapPoBox: (customer.sapPoBox as string) ?? "",
    },
  });

  const onSubmit = async (data: SapGeneralDataInput) => {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: 5, ...data }),
    });
    router.push("/onboarding/6");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <p className="text-sm text-gray-500">
        Provide SAP-formatted master data. These fields map directly to SAP customer master
        record (KNA1) and are used for ERP account creation.
      </p>

      {/* Classification */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 border-b pb-2">
          Classification
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="form-label">Account Group (KTOKD) *</label>
            <select {...register("sapAccountGroup")} className="form-input">
              <option value="">Select account group…</option>
              {SAP_ACCOUNT_GROUPS.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
            {errors.sapAccountGroup && <p className="mt-1 text-xs text-red-600">{errors.sapAccountGroup.message}</p>}
          </div>

          <div>
            <label className="form-label">Customer Classification (KUKLA) *</label>
            <select {...register("sapCustomerClass")} className="form-input">
              <option value="">Select class…</option>
              {SAP_CUSTOMER_CLASSES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            {errors.sapCustomerClass && <p className="mt-1 text-xs text-red-600">{errors.sapCustomerClass.message}</p>}
          </div>

          <div>
            <label className="form-label">Industry Key (BRSCH) *</label>
            <select {...register("sapIndustry")} className="form-input">
              <option value="">Select industry…</option>
              {SAP_INDUSTRIES.map((i) => (
                <option key={i.value} value={i.value}>{i.label}</option>
              ))}
            </select>
            {errors.sapIndustry && <p className="mt-1 text-xs text-red-600">{errors.sapIndustry.message}</p>}
          </div>

          <div>
            <label className="form-label">Language Key (SPRAS) *</label>
            <select {...register("sapLanguage")} className="form-input">
              <option value="">Select language…</option>
              {SAP_LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
            {errors.sapLanguage && <p className="mt-1 text-xs text-red-600">{errors.sapLanguage.message}</p>}
          </div>

          <div>
            <label className="form-label">Order Currency (WAERS) *</label>
            <select {...register("sapCurrency")} className="form-input">
              <option value="">Select currency…</option>
              {SAP_CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.sapCurrency && <p className="mt-1 text-xs text-red-600">{errors.sapCurrency.message}</p>}
          </div>
        </div>
      </section>

      {/* Search Terms */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 border-b pb-2">
          Search Terms
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="form-label">Search Term 1 (MCOD1) * <span className="font-normal text-gray-400">max 20 chars</span></label>
            <input
              {...register("sapSearchTerm1")}
              className="form-input uppercase"
              placeholder="NANOCORE"
              maxLength={20}
            />
            {errors.sapSearchTerm1 && <p className="mt-1 text-xs text-red-600">{errors.sapSearchTerm1.message}</p>}
          </div>
          <div>
            <label className="form-label">Search Term 2 (MCOD2) <span className="font-normal text-gray-400">optional</span></label>
            <input
              {...register("sapSearchTerm2")}
              className="form-input uppercase"
              placeholder="NANOCORE US"
              maxLength={20}
            />
          </div>
        </div>
      </section>

      {/* Tax */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 border-b pb-2">
          Tax Information
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="form-label">Tax Number 1 / EIN (STCD1) *</label>
            <input
              {...register("sapTaxNumber1")}
              className="form-input"
              placeholder="12-3456789"
            />
            {errors.sapTaxNumber1 && <p className="mt-1 text-xs text-red-600">{errors.sapTaxNumber1.message}</p>}
          </div>
          <div>
            <label className="form-label">VAT Registration No. (STCEG) <span className="font-normal text-gray-400">optional</span></label>
            <input
              {...register("sapVatRegNumber")}
              className="form-input"
              placeholder="DE123456789"
            />
          </div>
          <div>
            <label className="form-label">Tax Jurisdiction Code <span className="font-normal text-gray-400">optional</span></label>
            <input
              {...register("sapTaxJurisdiction")}
              className="form-input"
              placeholder="CA0000000"
            />
          </div>
        </div>
      </section>

      {/* Structured Address */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 border-b pb-2">
          SAP-Formatted Address
        </h3>
        <p className="text-xs text-gray-400">
          SAP requires address in structured format (separate street, city, postal code fields).
        </p>
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="form-label">Street (STRAS) *</label>
            <input {...register("sapStreet")} className="form-input" placeholder="Silicon Valley Blvd" />
            {errors.sapStreet && <p className="mt-1 text-xs text-red-600">{errors.sapStreet.message}</p>}
          </div>
          <div>
            <label className="form-label">House No. <span className="font-normal text-gray-400">optional</span></label>
            <input {...register("sapHouseNumber")} className="form-input" placeholder="2050" />
          </div>
          <div>
            <label className="form-label">City (ORT01) *</label>
            <input {...register("sapCity")} className="form-input" placeholder="San Jose" />
            {errors.sapCity && <p className="mt-1 text-xs text-red-600">{errors.sapCity.message}</p>}
          </div>
          <div>
            <label className="form-label">Postal Code (PSTLZ) *</label>
            <input {...register("sapPostalCode")} className="form-input" placeholder="95110" />
            {errors.sapPostalCode && <p className="mt-1 text-xs text-red-600">{errors.sapPostalCode.message}</p>}
          </div>
          <div>
            <label className="form-label">Region / State (REGIO) * <span className="font-normal text-gray-400">2–3 chars</span></label>
            <input
              {...register("sapRegion")}
              className="form-input uppercase"
              placeholder="CA"
              maxLength={3}
            />
            {errors.sapRegion && <p className="mt-1 text-xs text-red-600">{errors.sapRegion.message}</p>}
          </div>
          <div>
            <label className="form-label">P.O. Box (PFACH) <span className="font-normal text-gray-400">optional</span></label>
            <input {...register("sapPoBox")} className="form-input" placeholder="PO Box 1234" />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={() => router.push("/onboarding/4")} className="btn-secondary">
          ← Back
        </button>
        <button type="submit" disabled={loading} className="btn-primary px-8">
          {loading ? "Saving…" : "Continue to Review →"}
        </button>
      </div>
    </form>
  );
}
