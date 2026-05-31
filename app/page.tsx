import Link from "next/link";
import {
  Cpu,
  ShieldCheck,
  ClipboardList,
  Users,
  ArrowRight,
  Zap,
  Globe,
  Award,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-7 w-7 text-blue-400" />
            <span className="text-xl font-bold text-white">ChipWorks</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-gray-300 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/auth/register" className="btn-primary text-sm">
              Start Onboarding
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-24 text-center">
        <div className="mx-auto max-w-4xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-1.5 text-sm text-blue-300">
            <Zap className="h-3.5 w-3.5" />
            Trusted by 500+ semiconductor design teams worldwide
          </div>
          <h1 className="mt-6 text-5xl font-extrabold leading-tight text-white sm:text-6xl">
            Streamlined{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Customer Onboarding
            </span>{" "}
            for Silicon
          </h1>
          <p className="mt-6 text-lg text-gray-400 max-w-2xl mx-auto">
            Qualify faster, stay compliant, and get matched to the right products.
            ChipWorks guides your team through every step of the semiconductor procurement process.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/auth/register" className="btn-primary gap-2 text-base px-6 py-3">
              Begin Onboarding <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/auth/login" className="btn-secondary gap-2 text-base px-6 py-3 border-white/20 bg-white/5 text-white hover:bg-white/10">
              Existing Customer
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ClipboardList,
                title: "5-Step Wizard",
                desc: "Guided onboarding covering company profile, technical specs, compliance, and product selection.",
                color: "text-blue-400",
                bg: "bg-blue-400/10",
              },
              {
                icon: ShieldCheck,
                title: "NDA & Compliance",
                desc: "Digital NDA acknowledgment, export control classification, and end-use declarations.",
                color: "text-green-400",
                bg: "bg-green-400/10",
              },
              {
                icon: Cpu,
                title: "Tech Qualification",
                desc: "Specify technology node, fab process, design type, and annual wafer volumes.",
                color: "text-cyan-400",
                bg: "bg-cyan-400/10",
              },
              {
                icon: Users,
                title: "FAE Assignment",
                desc: "Get matched to a dedicated Field Application Engineer upon approval.",
                color: "text-purple-400",
                bg: "bg-purple-400/10",
              },
            ].map(({ icon: Icon, title, desc, color, bg }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
              >
                <div className={`mb-4 inline-flex rounded-xl p-3 ${bg}`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
                <h3 className="mb-2 font-semibold text-white">{title}</h3>
                <p className="text-sm text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t border-white/10 px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { value: "48h", label: "Avg. approval time", icon: Zap },
              { value: "30+", label: "Countries served", icon: Globe },
              { value: "99.9%", label: "Compliance rate", icon: Award },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label}>
                <Icon className="mx-auto mb-2 h-5 w-5 text-blue-400" />
                <div className="text-3xl font-bold text-white">{value}</div>
                <div className="text-sm text-gray-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        © 2026 ChipWorks Inc. · Semiconductor Customer Onboarding Platform
      </footer>
    </div>
  );
}
