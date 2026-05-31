"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Cpu, AlertCircle } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations";

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setServerError("");
    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setServerError("Invalid email or password.");
      setLoading(false);
      return;
    }

    // Redirect based on role — fetch session to determine
    const res = await fetch("/api/auth/session");
    const session = await res.json();
    const approvalRoles = ["REQUESTOR", "VALIDATOR", "L1_APPROVER", "L2_APPROVER", "MDC"];
    if (session?.user?.role === "ADMIN") {
      router.push("/admin");
    } else if (approvalRoles.includes(session?.user?.role)) {
      router.push("/master-data");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-white">
            <Cpu className="h-8 w-8 text-blue-400" />
            <span className="text-2xl font-bold">ChipWorks</span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-1 text-gray-400">Sign in to your account</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {serverError}
              </div>
            )}

            <div>
              <label className="form-label">Email address</label>
              <input
                type="email"
                {...register("email")}
                className="form-input"
                placeholder="you@company.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Password</label>
              <input
                type="password"
                {...register("password")}
                className="form-input"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            New customer?{" "}
            <Link href="/auth/register" className="font-medium text-blue-600 hover:underline">
              Start onboarding
            </Link>
          </p>

          <div className="mt-6 rounded-lg bg-blue-50 p-3 text-xs text-blue-700 border border-blue-100">
            <p className="font-semibold mb-1">Demo credentials:</p>
            <p>Admin: admin@chipworks.com / Admin@1234</p>
            <p>Customer: techdesign@nanocore.io / Customer@1</p>
            <p className="mt-1 font-semibold">Master Data flow (password: Approve@123):</p>
            <p>Requestor: requestor1@chipworks.com</p>
            <p>Validator: validator1@chipworks.com</p>
            <p>L1 Approver: l1approver1@chipworks.com</p>
            <p>L2 Approver: l2approver1@chipworks.com</p>
            <p>MDC: mdc1@chipworks.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
