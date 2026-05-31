"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { masterDataSchema, type MasterDataInput } from "@/lib/validations";
import {
  SAP_ACCOUNT_GROUPS, SAP_INDUSTRIES, SAP_CUSTOMER_CLASSES,
  SAP_LANGUAGES, SAP_CURRENCIES, SAP_RISK_CATEGORIES,
  SAP_INCOTERMS, SAP_SHIPPING_CONDITIONS, SAP_DELIVERY_PRIORITIES,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Props {
  defaultValues?: Partial<MasterDataInput>;
  onSubmit: (data: MasterDataInput, saveDraft: boolean) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
}

type Tab = "kna1" | "knb1" | "knvv";

const TABS: { id: Tab; label: string; sub: string }[] = [
  { id: "kna1", label: "General Data", sub: "KNA1" },
  { id: "knb1", label: "Company Code", sub: "KNB1" },
  { id: "knvv", label: "Sales Area",   sub: "KNVV" },
];

export default function MasterDataForm({ defaultValues = {}, onSubmit, submitLabel = "Submit for Approval", loading = false }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("kna1");
  const [savingDraft, setSavingDraft] = useState(false);

  const {
    register, handleSubmit, formState: { errors },
  } = useForm<MasterDataInput>({
    resolver: zodResolver(masterDataSchema),
    defaultValues: {
      companyName: "", accountGroup: "", searchTerm1: "", searchTerm2: "",
      language: "", currency: "", industry: "", customerClass: "",
      taxNumber1: "", vatRegNumber: "", taxJurisdiction: "",
      street: "", houseNumber: "", city: "", postalCode: "", region: "", country: "",
      phone: "", email: "",
      companyCode: "", reconciliationAccount: "", sortKey: "",
      paymentTermsCC: "", dunningProcedure: "", creditControlArea: "",
      creditLimit: "", riskCategory: "",
      salesOrg: "", distributionChannel: "", division: "", customerGroup: "",
      salesAreaCurrency: "", paymentTermsSA: "", incoterms1: "", incoterms2: "",
      shippingConditions: "", deliveryPriority: "",
      ...defaultValues,
    },
  });

  const handleDraft = handleSubmit((data) => {
    setSavingDraft(true);
    return onSubmit(data, true).finally(() => setSavingDraft(false));
  });

  const inp = "form-input";
  const sel = "form-input";
  const err = (msg?: string) => msg ? <p className="mt-1 text-xs text-red-600">{msg}</p> : null;

  const Field = ({ label, sapKey, children, required }: { label: string; sapKey: string; children: React.ReactNode; required?: boolean }) => (
    <div>
      <label className="form-label">
        {label}{required && " *"} <span className="text-xs font-normal text-gray-400 font-mono">{sapKey}</span>
      </label>
      {children}
    </div>
  );

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data, false))} className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "px-6 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === t.id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            {t.label}
            <span className="ml-1.5 text-xs font-mono text-gray-400">{t.sub}</span>
          </button>
        ))}
      </div>

      {/* ── KNA1 ─────────────────────────────────────────────────────────── */}
      {activeTab === "kna1" && (
        <div className="space-y-6">
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Classification</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Company Name" sapKey="NAME1" required>
                  <input {...register("companyName")} className={inp} placeholder="Acme Semiconductor Ltd." />
                  {err(errors.companyName?.message)}
                </Field>
              </div>
              <Field label="Account Group" sapKey="KTOKD" required>
                <select {...register("accountGroup")} className={sel}>
                  <option value="">Select…</option>
                  {SAP_ACCOUNT_GROUPS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
                {err(errors.accountGroup?.message)}
              </Field>
              <Field label="Customer Class" sapKey="KUKLA">
                <select {...register("customerClass")} className={sel}>
                  <option value="">Select…</option>
                  {SAP_CUSTOMER_CLASSES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </Field>
              <Field label="Industry Key" sapKey="BRSCH">
                <select {...register("industry")} className={sel}>
                  <option value="">Select…</option>
                  {SAP_INDUSTRIES.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                </select>
              </Field>
              <Field label="Language" sapKey="SPRAS">
                <select {...register("language")} className={sel}>
                  <option value="">Select…</option>
                  {SAP_LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </Field>
              <Field label="Currency" sapKey="WAERS">
                <select {...register("currency")} className={sel}>
                  <option value="">Select…</option>
                  {SAP_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Search Terms</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Search Term 1" sapKey="MCOD1">
                <input {...register("searchTerm1")} className={inp + " uppercase"} placeholder="ACME" maxLength={20} />
              </Field>
              <Field label="Search Term 2" sapKey="MCOD2">
                <input {...register("searchTerm2")} className={inp + " uppercase"} placeholder="ACME US" maxLength={20} />
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Tax Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tax Number 1 / EIN" sapKey="STCD1" required>
                <input {...register("taxNumber1")} className={inp} placeholder="12-3456789" />
                {err(errors.taxNumber1?.message)}
              </Field>
              <Field label="VAT Registration No." sapKey="STCEG">
                <input {...register("vatRegNumber")} className={inp} placeholder="DE123456789" />
              </Field>
              <Field label="Tax Jurisdiction Code" sapKey="TAXJURCODE">
                <input {...register("taxJurisdiction")} className={inp} placeholder="CA0000000" />
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Address</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Field label="Street" sapKey="STRAS" required>
                  <input {...register("street")} className={inp} placeholder="Innovation Drive" />
                  {err(errors.street?.message)}
                </Field>
              </div>
              <Field label="House No." sapKey="HOUSE_NUM1">
                <input {...register("houseNumber")} className={inp} placeholder="100" />
              </Field>
              <Field label="City" sapKey="ORT01" required>
                <input {...register("city")} className={inp} placeholder="San Jose" />
                {err(errors.city?.message)}
              </Field>
              <Field label="Postal Code" sapKey="PSTLZ" required>
                <input {...register("postalCode")} className={inp} placeholder="95110" />
                {err(errors.postalCode?.message)}
              </Field>
              <Field label="Region / State" sapKey="REGIO" required>
                <input {...register("region")} className={inp + " uppercase"} placeholder="CA" maxLength={3} />
                {err(errors.region?.message)}
              </Field>
              <Field label="Country" sapKey="LAND1" required>
                <input {...register("country")} className={inp} placeholder="US" />
                {err(errors.country?.message)}
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Contact</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" sapKey="TEL1_NUMBR">
                <input {...register("phone")} className={inp} placeholder="+1-408-555-0100" />
              </Field>
              <Field label="Email" sapKey="SMTP_ADDR">
                <input {...register("email")} type="email" className={inp} placeholder="contact@company.com" />
                {err(errors.email?.message)}
              </Field>
            </div>
          </section>
        </div>
      )}

      {/* ── KNB1 ─────────────────────────────────────────────────────────── */}
      {activeTab === "knb1" && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Company Code data is required for accounting integration.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company Code" sapKey="BUKRS">
              <input {...register("companyCode")} className={inp} placeholder="1000" />
            </Field>
            <Field label="Reconciliation Account" sapKey="AKONT">
              <input {...register("reconciliationAccount")} className={inp} placeholder="140000" />
            </Field>
            <Field label="Sort Key" sapKey="ZUAWA">
              <input {...register("sortKey")} className={inp} placeholder="001" />
            </Field>
            <Field label="Payment Terms" sapKey="ZTERM">
              <input {...register("paymentTermsCC")} className={inp} placeholder="NT30" />
            </Field>
            <Field label="Dunning Procedure" sapKey="MAHNA">
              <input {...register("dunningProcedure")} className={inp} placeholder="Z1" />
            </Field>
            <Field label="Credit Control Area" sapKey="KKBER">
              <input {...register("creditControlArea")} className={inp} placeholder="1000" />
            </Field>
            <Field label="Credit Limit" sapKey="KLIMK">
              <input {...register("creditLimit")} className={inp} placeholder="250000.00" />
            </Field>
            <Field label="Risk Category" sapKey="VRISK">
              <select {...register("riskCategory")} className={sel}>
                <option value="">Select…</option>
                {SAP_RISK_CATEGORIES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </Field>
          </div>
        </div>
      )}

      {/* ── KNVV ─────────────────────────────────────────────────────────── */}
      {activeTab === "knvv" && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Sales Area data determines pricing, shipping, and order conditions.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sales Organization" sapKey="VKORG">
              <input {...register("salesOrg")} className={inp} placeholder="1000" />
            </Field>
            <Field label="Distribution Channel" sapKey="VTWEG">
              <input {...register("distributionChannel")} className={inp} placeholder="10" />
            </Field>
            <Field label="Division" sapKey="SPART">
              <input {...register("division")} className={inp} placeholder="00" />
            </Field>
            <Field label="Customer Group" sapKey="KDGRP">
              <input {...register("customerGroup")} className={inp} placeholder="01" />
            </Field>
            <Field label="Currency" sapKey="WAERS">
              <select {...register("salesAreaCurrency")} className={sel}>
                <option value="">Select…</option>
                {SAP_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Payment Terms" sapKey="ZTERM">
              <input {...register("paymentTermsSA")} className={inp} placeholder="NT30" />
            </Field>
            <Field label="Incoterms Part 1" sapKey="INCO1">
              <select {...register("incoterms1")} className={sel}>
                <option value="">Select…</option>
                {SAP_INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <Field label="Incoterms Location" sapKey="INCO2">
              <input {...register("incoterms2")} className={inp} placeholder="San Jose CA" />
            </Field>
            <Field label="Shipping Conditions" sapKey="VSBED">
              <select {...register("shippingConditions")} className={sel}>
                <option value="">Select…</option>
                {SAP_SHIPPING_CONDITIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Delivery Priority" sapKey="LPRIO">
              <select {...register("deliveryPriority")} className={sel}>
                <option value="">Select…</option>
                {SAP_DELIVERY_PRIORITIES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </Field>
          </div>
        </div>
      )}

      {/* Tab nav hints */}
      <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
        <span>
          {activeTab !== "kna1" && (
            <button type="button" onClick={() => setActiveTab(activeTab === "knvv" ? "knb1" : "kna1")} className="text-blue-500 hover:underline">
              ← Previous section
            </button>
          )}
        </span>
        <span>
          {activeTab !== "knvv" && (
            <button type="button" onClick={() => setActiveTab(activeTab === "kna1" ? "knb1" : "knvv")} className="text-blue-500 hover:underline">
              Next section →
            </button>
          )}
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t pt-5">
        <button
          type="button"
          onClick={handleDraft}
          disabled={savingDraft || loading}
          className="btn-secondary"
        >
          {savingDraft ? "Saving…" : "Save as Draft"}
        </button>
        <button type="submit" disabled={loading || savingDraft} className="btn-primary px-8">
          {loading ? "Submitting…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
