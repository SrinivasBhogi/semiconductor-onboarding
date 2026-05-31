import { Check, X, Clock, Zap } from "lucide-react";
import { APPROVAL_LEVELS, MD_STATUS_CONFIG } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ApprovalStep {
  id: string;
  level: number;
  role: string;
  action: string;
  comments: string | null;
  createdAt: string;
  actor: { name: string | null; email: string };
}

interface Props {
  status: string;
  approvalSteps: ApprovalStep[];
  submittedAt: string | null;
  submittedBy: { name: string | null; email: string };
}

function fmt(d: string) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function ApprovalTimeline({ status, approvalSteps, submittedAt, submittedBy }: Props) {
  const isDone = (level: number) => approvalSteps.some(s => s.level === level && s.action === "APPROVED");
  const isRejected = (level: number) => approvalSteps.some(s => s.level === level && s.action === "REJECTED");
  const getStep = (level: number) => approvalSteps.find(s => s.level === level);

  // Determine which level is currently active
  const activeLevel = (() => {
    if (status === "PENDING_VALIDATION") return 1;
    if (status === "PENDING_L1") return 2;
    if (status === "PENDING_L2") return 3;
    if (status === "PENDING_EXECUTION") return 4;
    return null;
  })();

  const statusCfg = MD_STATUS_CONFIG[status] ?? MD_STATUS_CONFIG["DRAFT"];

  return (
    <div className="space-y-4">
      {/* Overall status banner */}
      <div className={cn("flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium", statusCfg.bg, statusCfg.color)}>
        <span className="h-2 w-2 rounded-full bg-current opacity-70" />
        {statusCfg.label}
        {status === "REJECTED" && <span className="ml-auto text-xs font-normal opacity-70">Returned to requestor</span>}
        {status === "EXECUTED" && <span className="ml-auto text-xs font-normal opacity-70">Completed in SAP</span>}
      </div>

      {/* Submission node */}
      <div className="flex gap-4">
        <div className="flex flex-col items-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
            <Check className="h-4 w-4" />
          </div>
          <div className="mt-1 w-0.5 flex-1 bg-gray-200" />
        </div>
        <div className="pb-4 pt-1">
          <p className="text-sm font-medium text-gray-800">Submitted</p>
          <p className="text-xs text-gray-500">
            {submittedAt ? fmt(submittedAt) : "Not yet submitted"} — {submittedBy.name ?? submittedBy.email}
          </p>
        </div>
      </div>

      {/* Approval levels */}
      {APPROVAL_LEVELS.map((lvl, i) => {
        const step = getStep(lvl.level);
        const done = isDone(lvl.level);
        const rejected = isRejected(lvl.level);
        const active = activeLevel === lvl.level;
        const isLast = i === APPROVAL_LEVELS.length - 1;

        return (
          <div key={lvl.level} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                done     ? "bg-green-500 text-white" :
                rejected ? "bg-red-500 text-white" :
                active   ? "bg-blue-500 text-white ring-4 ring-blue-100" :
                           "bg-gray-100 text-gray-400"
              )}>
                {done ? <Check className="h-4 w-4" /> :
                 rejected ? <X className="h-4 w-4" /> :
                 active ? <Clock className="h-4 w-4 animate-pulse" /> :
                 lvl.level === 4 ? <Zap className="h-4 w-4" /> :
                 <span>{lvl.level}</span>}
              </div>
              {!isLast && <div className={cn("mt-1 w-0.5 flex-1", done ? "bg-green-300" : "bg-gray-200")} />}
            </div>

            <div className={cn("pb-4 pt-1 flex-1", isLast && "pb-0")}>
              <div className="flex items-baseline gap-2">
                <p className={cn(
                  "text-sm font-medium",
                  done ? "text-green-700" : rejected ? "text-red-700" : active ? "text-blue-700" : "text-gray-400"
                )}>
                  {lvl.label}
                </p>
                <span className="text-xs font-mono text-gray-400">{lvl.role.replace("_", " ")}</span>
              </div>

              {step ? (
                <div className="mt-1">
                  <p className="text-xs text-gray-500">
                    {fmt(step.createdAt)} — {step.actor.name ?? step.actor.email}
                  </p>
                  {step.comments && (
                    <p className={cn(
                      "mt-1 rounded-md px-3 py-1.5 text-xs",
                      step.action === "REJECTED" ? "bg-red-50 text-red-700" : "bg-gray-50 text-gray-600"
                    )}>
                      "{step.comments}"
                    </p>
                  )}
                </div>
              ) : active ? (
                <p className="mt-1 text-xs text-blue-500">Awaiting action…</p>
              ) : (
                <p className="mt-1 text-xs text-gray-400">Pending</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
