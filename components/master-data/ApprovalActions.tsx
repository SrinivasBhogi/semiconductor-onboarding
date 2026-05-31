"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  recordId: string;
  userRole: string;
  recordStatus: string;
}

export default function ApprovalActions({ recordId, userRole, recordStatus }: Props) {
  const router = useRouter();
  const [comments, setComments] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isMDC = userRole === "MDC";
  const actionVerb = isMDC ? "Execute" : "Approve";

  const post = async (action: string) => {
    if (action === "REJECT" && !comments.trim()) {
      setError("Rejection reason is required.");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch(`/api/master-data/${recordId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, comments: comments.trim() || undefined }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? "Something went wrong.");
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-700">Your Action Required</h3>

      {error && (
        <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">{error}</p>
      )}

      {/* Comments / Rejection reason */}
      <div>
        <label className="form-label">
          {rejecting ? "Rejection Reason *" : "Comments (optional)"}
        </label>
        <textarea
          value={comments}
          onChange={e => setComments(e.target.value)}
          rows={3}
          className="form-input resize-none"
          placeholder={rejecting ? "Explain why this record is being rejected…" : "Add any notes for the next reviewer…"}
        />
      </div>

      {/* Buttons */}
      {!rejecting ? (
        <div className="flex gap-3">
          <button
            onClick={() => post(isMDC ? "EXECUTE" : "APPROVE")}
            disabled={loading}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50",
              isMDC ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"
            )}
          >
            {isMDC ? <Zap className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            {loading ? "Processing…" : isMDC ? "Execute in SAP" : actionVerb}
          </button>
          <button
            onClick={() => setRejecting(true)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" /> Reject
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={() => post("REJECT")}
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            {loading ? "Rejecting…" : "Confirm Rejection"}
          </button>
          <button
            onClick={() => { setRejecting(false); setComments(""); }}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      )}

      {isMDC && (
        <p className="text-xs text-gray-400">
          Executing will mark this record as completed and generate the SAP customer master.
        </p>
      )}
    </div>
  );
}
