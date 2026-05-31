"use client";

import { useRouter } from "next/navigation";
import MasterDataForm from "@/components/master-data/MasterDataForm";
import type { MasterDataInput } from "@/lib/validations";
import { useState } from "react";

export default function NewMasterDataPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: MasterDataInput, saveDraft: boolean) => {
    setLoading(true);
    const res = await fetch("/api/master-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, saveDraft }),
    });
    if (res.ok) {
      const record = await res.json();
      router.push(`/master-data/${record.id}`);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Customer Master Data Request</h1>
        <p className="text-sm text-gray-500 mt-1">
          Complete all three sections (KNA1, KNB1, KNVV) and submit for the approval workflow.
        </p>
      </div>

      <div className="card p-8">
        <MasterDataForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
