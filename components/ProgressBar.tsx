"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Company Profile", short: "Company" },
  { label: "Technical Requirements", short: "Technical" },
  { label: "Compliance & Legal", short: "Compliance" },
  { label: "Product Interest", short: "Products" },
  { label: "SAP General Data", short: "SAP Data" },
  { label: "Review & Submit", short: "Review" },
];

interface ProgressBarProps {
  currentStep: number;
  completedSteps: number;
}

export function ProgressBar({ currentStep, completedSteps }: ProgressBarProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const stepNum = index + 1;
          const isCompleted = (completedSteps & (1 << index)) !== 0;
          const isCurrent = stepNum === currentStep;

          return (
            <div key={stepNum} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                    isCompleted
                      ? "border-blue-600 bg-blue-600 text-white"
                      : isCurrent
                      ? "border-blue-600 bg-white text-blue-600"
                      : "border-gray-300 bg-white text-gray-400"
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : stepNum}
                </div>
                <span
                  className={cn(
                    "mt-1.5 hidden text-xs font-medium sm:block",
                    isCurrent
                      ? "text-blue-600"
                      : isCompleted
                      ? "text-blue-500"
                      : "text-gray-400"
                  )}
                >
                  {step.short}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-1 h-0.5 flex-1 transition-colors",
                    isCompleted ? "bg-blue-600" : "bg-gray-200"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
