"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import MasterDataForm from "@/components/master-data/MasterDataForm";
import type { MasterDataInput } from "@/lib/validations";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function EditMasterDataPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [record, setRecord] = useState<MasterDataInput | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/master-data/${params.id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError(data.error); return; }
        setRecord(data);
      })
      .catch(() => setError("Failed to load record."))
      .finally(() => setFetching(false));
  }, [params.id]);

  const handleSubmit = async (data: MasterDataInput, saveDraft: boolean) => {
    setLoading(true);
    const res = await fetch(`/api/master-data/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, saveDraft }),
    });
    if (res.ok) {
      router.push(`/master-data/${params.id}`);
    } else {
      const d = await res.json();
      setError(d.error ?? "Failed to save.");
    }
    setLoading(false);
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400 text-sm">
        Loading…
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error || "Record not found."}
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/master-data/${params.id}`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Edit & Resubmit</h1>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
        This record was rejected. Update the fields below and resubmit for approval.
      </div>

      <div className="card p-8">
        <MasterDataForm
          defaultValues={record}
          onSubmit={handleSubmit}
          submitLabel="Resubmit for Approval"
          loading={loading}
        />
      </div>
    </div>
  );
}
