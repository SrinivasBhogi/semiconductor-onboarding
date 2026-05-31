"use client";

import { useState } from "react";
import { Download, Save, ChevronDown, ChevronUp } from "lucide-react";
import {
  SAP_RISK_CATEGORIES,
  SAP_INCOTERMS,
  SAP_SHIPPING_CONDITIONS,
  SAP_DELIVERY_PRIORITIES,
  SAP_CURRENCIES,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

interface SapCompanyCodeData {
  companyCode: string;
  reconciliationAccount: string;
  sortKey: string;
  paymentTerms: string;
  dunningProcedure: string;
  dunningBlock: string;
  paymentBlock: string;
  creditControlArea: string;
  creditLimit: string;
  riskCategory: string;
  headOfficeAccount: string;
  interestIndicator: string;
}

interface SapSalesAreaData {
  salesOrg: string;
  distributionChannel: string;
  division: string;
  customerGroup: string;
  salesDistrict: string;
  salesOffice: string;
  salesGroup: string;
  currency: string;
  paymentTerms: string;
  incoterms1: string;
  incoterms2: string;
  shippingConditions: string;
  deliveryPriority: string;
  priceGroup: string;
  priceList: string;
  orderProbability: string;
  rebate: boolean;
}

interface Props {
  customerId: string;
  sapCompanyCode: SapCompanyCodeData | null;
  sapSalesArea: SapSalesAreaData | null;
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-gray-50 px-5 py-3 border-b text-left"
      >
        <span className="text-sm font-semibold text-gray-700">{title}</span>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
      </button>
      {open && <div className="p-5 space-y-4">{children}</div>}
    </div>
  );
}

function FieldRow({ label, sapKey, children }: { label: string; sapKey: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-3 items-start">
      <div className="pt-2">
        <span className="text-sm text-gray-700">{label}</span>
        <span className="block text-xs text-gray-400 font-mono">{sapKey}</span>
      </div>
      <div className="col-span-2">{children}</div>
    </div>
  );
}

export default function SapMasterDataPanel({ customerId, sapCompanyCode, sapSalesArea }: Props) {
  const [ccData, setCcData] = useState<SapCompanyCodeData>(sapCompanyCode ?? {
    companyCode: "", reconciliationAccount: "", sortKey: "", paymentTerms: "",
    dunningProcedure: "", dunningBlock: "", paymentBlock: "", creditControlArea: "",
    creditLimit: "", riskCategory: "", headOfficeAccount: "", interestIndicator: "",
  });

  const [saData, setSaData] = useState<SapSalesAreaData>(sapSalesArea ?? {
    salesOrg: "", distributionChannel: "", division: "", customerGroup: "",
    salesDistrict: "", salesOffice: "", salesGroup: "", currency: "",
    paymentTerms: "", incoterms1: "", incoterms2: "", shippingConditions: "",
    deliveryPriority: "", priceGroup: "", priceList: "", orderProbability: "", rebate: false,
  });

  const [savingCC, setSavingCC] = useState(false);
  const [savingSA, setSavingSA] = useState(false);
  const [savingCCOk, setSavingCCOk] = useState(false);
  const [savingSAOk, setSavingSAOk] = useState(false);
  const [payload, setPayload] = useState<string | null>(null);
  const [loadingPayload, setLoadingPayload] = useState(false);

  const saveCompanyCode = async () => {
    setSavingCC(true);
    await fetch(`/api/admin/customers/${customerId}/sap/company-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ccData),
    });
    setSavingCC(false);
    setSavingCCOk(true);
    setTimeout(() => setSavingCCOk(false), 3000);
  };

  const saveSalesArea = async () => {
    setSavingSA(true);
    await fetch(`/api/admin/customers/${customerId}/sap/sales-area`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saData),
    });
    setSavingSA(false);
    setSavingSAOk(true);
    setTimeout(() => setSavingSAOk(false), 3000);
  };

  const generatePayload = async () => {
    setLoadingPayload(true);
    const res = await fetch(`/api/admin/customers/${customerId}/sap/payload`);
    const json = await res.json();
    setPayload(JSON.stringify(json, null, 2));
    setLoadingPayload(false);
  };

  const downloadPayload = () => {
    if (!payload) return;
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sap-customer-${customerId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400";
  const selectCls = inputCls;

  return (
    <div className="space-y-5">
      {/* Company Code Data – KNB1 */}
      <Section title="Company Code Data (KNB1)">
        <FieldRow label="Company Code" sapKey="BUKRS">
          <input className={inputCls} value={ccData.companyCode} onChange={e => setCcData(p => ({ ...p, companyCode: e.target.value }))} placeholder="1000" />
        </FieldRow>
        <FieldRow label="Reconciliation Account" sapKey="AKONT">
          <input className={inputCls} value={ccData.reconciliationAccount} onChange={e => setCcData(p => ({ ...p, reconciliationAccount: e.target.value }))} placeholder="140000" />
        </FieldRow>
        <FieldRow label="Sort Key" sapKey="ZUAWA">
          <input className={inputCls} value={ccData.sortKey} onChange={e => setCcData(p => ({ ...p, sortKey: e.target.value }))} placeholder="001" />
        </FieldRow>
        <FieldRow label="Payment Terms" sapKey="ZTERM">
          <input className={inputCls} value={ccData.paymentTerms} onChange={e => setCcData(p => ({ ...p, paymentTerms: e.target.value }))} placeholder="NT30" />
        </FieldRow>
        <FieldRow label="Dunning Procedure" sapKey="MAHNA">
          <input className={inputCls} value={ccData.dunningProcedure} onChange={e => setCcData(p => ({ ...p, dunningProcedure: e.target.value }))} placeholder="Z1" />
        </FieldRow>
        <FieldRow label="Dunning Block" sapKey="MANSP">
          <input className={inputCls} value={ccData.dunningBlock} onChange={e => setCcData(p => ({ ...p, dunningBlock: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Payment Block" sapKey="ZAHLS">
          <input className={inputCls} value={ccData.paymentBlock} onChange={e => setCcData(p => ({ ...p, paymentBlock: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Credit Control Area" sapKey="KKBER">
          <input className={inputCls} value={ccData.creditControlArea} onChange={e => setCcData(p => ({ ...p, creditControlArea: e.target.value }))} placeholder="1000" />
        </FieldRow>
        <FieldRow label="Credit Limit" sapKey="KLIMK">
          <input className={inputCls} value={ccData.creditLimit} onChange={e => setCcData(p => ({ ...p, creditLimit: e.target.value }))} placeholder="500000.00" />
        </FieldRow>
        <FieldRow label="Risk Category" sapKey="VRISK">
          <select className={selectCls} value={ccData.riskCategory} onChange={e => setCcData(p => ({ ...p, riskCategory: e.target.value }))}>
            <option value="">Select…</option>
            {SAP_RISK_CATEGORIES.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </FieldRow>
        <FieldRow label="Head Office Account" sapKey="KNRZE">
          <input className={inputCls} value={ccData.headOfficeAccount} onChange={e => setCcData(p => ({ ...p, headOfficeAccount: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Interest Indicator" sapKey="ZINRT">
          <input className={inputCls} value={ccData.interestIndicator} onChange={e => setCcData(p => ({ ...p, interestIndicator: e.target.value }))} placeholder="" />
        </FieldRow>

        <div className="flex justify-end pt-2">
          <button
            onClick={saveCompanyCode}
            disabled={savingCC}
            className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              savingCCOk
                ? "bg-green-100 text-green-700"
                : "bg-blue-600 text-white hover:bg-blue-700"
            )}
          >
            <Save className="h-4 w-4" />
            {savingCC ? "Saving…" : savingCCOk ? "Saved!" : "Save Company Code Data"}
          </button>
        </div>
      </Section>

      {/* Sales Area Data – KNVV */}
      <Section title="Sales Area Data (KNVV)">
        <FieldRow label="Sales Organization" sapKey="VKORG">
          <input className={inputCls} value={saData.salesOrg} onChange={e => setSaData(p => ({ ...p, salesOrg: e.target.value }))} placeholder="1000" />
        </FieldRow>
        <FieldRow label="Distribution Channel" sapKey="VTWEG">
          <input className={inputCls} value={saData.distributionChannel} onChange={e => setSaData(p => ({ ...p, distributionChannel: e.target.value }))} placeholder="10" />
        </FieldRow>
        <FieldRow label="Division" sapKey="SPART">
          <input className={inputCls} value={saData.division} onChange={e => setSaData(p => ({ ...p, division: e.target.value }))} placeholder="00" />
        </FieldRow>
        <FieldRow label="Customer Group" sapKey="KDGRP">
          <input className={inputCls} value={saData.customerGroup} onChange={e => setSaData(p => ({ ...p, customerGroup: e.target.value }))} placeholder="01" />
        </FieldRow>
        <FieldRow label="Sales District" sapKey="BZIRK">
          <input className={inputCls} value={saData.salesDistrict} onChange={e => setSaData(p => ({ ...p, salesDistrict: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Sales Office" sapKey="VKBUR">
          <input className={inputCls} value={saData.salesOffice} onChange={e => setSaData(p => ({ ...p, salesOffice: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Sales Group" sapKey="VKGRP">
          <input className={inputCls} value={saData.salesGroup} onChange={e => setSaData(p => ({ ...p, salesGroup: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Currency" sapKey="WAERS">
          <select className={selectCls} value={saData.currency} onChange={e => setSaData(p => ({ ...p, currency: e.target.value }))}>
            <option value="">Select…</option>
            {SAP_CURRENCIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </FieldRow>
        <FieldRow label="Payment Terms" sapKey="ZTERM">
          <input className={inputCls} value={saData.paymentTerms} onChange={e => setSaData(p => ({ ...p, paymentTerms: e.target.value }))} placeholder="NT30" />
        </FieldRow>
        <FieldRow label="Incoterms Part 1" sapKey="INCO1">
          <select className={selectCls} value={saData.incoterms1} onChange={e => setSaData(p => ({ ...p, incoterms1: e.target.value }))}>
            <option value="">Select…</option>
            {SAP_INCOTERMS.map(i => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </FieldRow>
        <FieldRow label="Incoterms Location" sapKey="INCO2">
          <input className={inputCls} value={saData.incoterms2} onChange={e => setSaData(p => ({ ...p, incoterms2: e.target.value }))} placeholder="San Jose CA" />
        </FieldRow>
        <FieldRow label="Shipping Conditions" sapKey="VSBED">
          <select className={selectCls} value={saData.shippingConditions} onChange={e => setSaData(p => ({ ...p, shippingConditions: e.target.value }))}>
            <option value="">Select…</option>
            {SAP_SHIPPING_CONDITIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </FieldRow>
        <FieldRow label="Delivery Priority" sapKey="LPRIO">
          <select className={selectCls} value={saData.deliveryPriority} onChange={e => setSaData(p => ({ ...p, deliveryPriority: e.target.value }))}>
            <option value="">Select…</option>
            {SAP_DELIVERY_PRIORITIES.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </FieldRow>
        <FieldRow label="Price Group" sapKey="KONDA">
          <input className={inputCls} value={saData.priceGroup} onChange={e => setSaData(p => ({ ...p, priceGroup: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Price List Type" sapKey="PLTYP">
          <input className={inputCls} value={saData.priceList} onChange={e => setSaData(p => ({ ...p, priceList: e.target.value }))} placeholder="" />
        </FieldRow>
        <FieldRow label="Order Probability %" sapKey="AWAHR">
          <input className={inputCls} type="number" min={0} max={100} value={saData.orderProbability} onChange={e => setSaData(p => ({ ...p, orderProbability: e.target.value }))} placeholder="50" />
        </FieldRow>
        <FieldRow label="Rebate Active" sapKey="BOKRE">
          <label className="flex items-center gap-2 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={saData.rebate}
              onChange={e => setSaData(p => ({ ...p, rebate: e.target.checked }))}
              className="h-4 w-4 rounded border-gray-300 text-blue-600"
            />
            <span className="text-sm text-gray-600">Customer participates in rebate</span>
          </label>
        </FieldRow>

        <div className="flex justify-end pt-2">
          <button
            onClick={saveSalesArea}
            disabled={savingSA}
            className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              savingSAOk
                ? "bg-green-100 text-green-700"
                : "bg-blue-600 text-white hover:bg-blue-700"
            )}
          >
            <Save className="h-4 w-4" />
            {savingSA ? "Saving…" : savingSAOk ? "Saved!" : "Save Sales Area Data"}
          </button>
        </div>
      </Section>

      {/* BAPI Payload Generator */}
      <div className="rounded-xl border border-orange-200 bg-orange-50 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-orange-800">SAP BAPI Payload</h3>
            <p className="text-xs text-orange-600 mt-0.5">
              Generates <code className="font-mono">BAPI_CUSTOMER_CREATEFROMDATA</code>-ready JSON for SAP RFC integration.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={generatePayload}
              disabled={loadingPayload}
              className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-700 transition-colors"
            >
              {loadingPayload ? "Generating…" : "Generate Payload"}
            </button>
            {payload && (
              <button
                onClick={downloadPayload}
                className="flex items-center gap-1.5 rounded-lg border border-orange-300 bg-white px-3 py-1.5 text-xs font-medium text-orange-700 hover:bg-orange-50 transition-colors"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            )}
          </div>
        </div>
        {payload && (
          <pre className="max-h-64 overflow-auto rounded-lg bg-gray-900 p-4 text-xs text-green-400 font-mono leading-relaxed">
            {payload}
          </pre>
        )}
      </div>
    </div>
  );
}
