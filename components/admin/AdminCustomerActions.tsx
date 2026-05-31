"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Clock, AlertCircle, Save } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  customer: {
    id: string;
    status: string;
    assignedFAE: string | null;
    adminNotes: string | null;
    submittedAt: string | null;
    approvedAt: string | null;
  };
}

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending", icon: Clock, color: "text-amber-600", bg: "hover:bg-amber-50" },
  { value: "IN_REVIEW", label: "In Review", icon: AlertCircle, color: "text-blue-600", bg: "hover:bg-blue-50" },
  { value: "APPROVED", label: "Approved", icon: CheckCircle2, color: "text-green-600", bg: "hover:bg-green-50" },
  { value: "REJECTED", label: "Rejected", icon: XCircle, color: "text-red-600", bg: "hover:bg-red-50" },
];

export default function AdminCustomerActions({ customer }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(customer.status);
  const [fae, setFae] = useState(customer.assignedFAE ?? "");
  const [notes, setNotes] = useState(customer.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await fetch(`/api/admin/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, assignedFAE: fae, adminNotes: notes }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {/* Timeline */}
      <div className="card p-5">
        <h3 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">Timeline</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Submitted</span>
            <span className="font-medium">
              {customer.submittedAt
                ? new Date(customer.submittedAt).toLocaleDateString()
                : "Not submitted"}
            </span>
          </div>
          {customer.approvedAt && (
            <div className="flex justify-between">
              <span className="text-gray-500">Approved</span>
              <span className="font-medium text-green-700">
                {new Date(customer.approvedAt).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Status Change */}
      <div className="card p-5">
        <h3 className="mb-4 font-semibold text-sm uppercase tracking-wide text-gray-500">Application Status</h3>
        <div className="grid grid-cols-2 gap-2">
          {STATUS_OPTIONS.map(({ value, label, icon: Icon, color, bg }) => (
            <button
              key={value}
              onClick={() => setStatus(value)}
              className={cn(
                "flex items-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-colors",
                status === value
                  ? `border-current ${color} bg-white shadow-sm`
                  : `border-gray-200 text-gray-500 ${bg}`,
              )}
            >
              <Icon className={cn("h-4 w-4", status === value ? color : "text-gray-400")} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* FAE Assignment */}
      <div className="card p-5">
        <h3 className="mb-3 font-semibold text-sm uppercase tracking-wide text-gray-500">Assign FAE</h3>
        <input
          value={fae}
          onChange={(e) => setFae(e.target.value)}
          className="form-input"
          placeholder="Name (email@chipworks.com)"
        />
      </div>

      {/* Admin Notes */}
      <div className="card p-5">
        <h3 className="mb-3 font-semibold text-sm uppercase tracking-wide text-gray-500">Internal Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          className="form-input resize-none"
          placeholder="Notes visible only to internal team…"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className={cn(
          "btn-primary w-full gap-2",
          saved && "bg-green-600 hover:bg-green-700"
        )}
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
      </button>
    </div>
  );
}
