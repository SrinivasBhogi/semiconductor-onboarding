import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProgressBar } from "@/components/ProgressBar";
import StepCompanyProfile from "@/components/onboarding/StepCompanyProfile";
import StepTechnicalRequirements from "@/components/onboarding/StepTechnicalRequirements";
import StepCompliance from "@/components/onboarding/StepCompliance";
import StepProductInterest from "@/components/onboarding/StepProductInterest";
import StepSapGeneralData from "@/components/onboarding/StepSapGeneralData";
import StepReview from "@/components/onboarding/StepReview";

const STEP_TITLES = [
  "Company Profile",
  "Technical Requirements",
  "Compliance & Legal",
  "Product Interest",
  "SAP General Data",
  "Review & Submit",
];

export default async function OnboardingStepPage({
  params,
}: {
  params: { step: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const stepNum = parseInt(params.step, 10);
  if (isNaN(stepNum) || stepNum < 1 || stepNum > 6) notFound();

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
  });

  if (!customer) redirect("/auth/login");

  const StepComponents = [
    StepCompanyProfile,
    StepTechnicalRequirements,
    StepCompliance,
    StepProductInterest,
    StepSapGeneralData,
    StepReview,
  ];

  const StepComponent = StepComponents[stepNum - 1];

  return (
    <div className="space-y-8">
      <div>
        <div className="mb-2 text-sm font-medium text-blue-600">
          Step {stepNum} of 6
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          {STEP_TITLES[stepNum - 1]}
        </h1>
      </div>

      <ProgressBar currentStep={stepNum} completedSteps={customer.completedSteps} />

      <div className="card p-8">
        <StepComponent customer={customer as Record<string, unknown>} step={stepNum} />
      </div>
    </div>
  );
}
