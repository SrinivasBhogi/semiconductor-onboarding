import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    select: { completedSteps: true },
  });

  if (!customer) redirect("/auth/login");

  // Find first incomplete step
  const steps = 5;
  for (let i = 1; i <= steps; i++) {
    const bit = 1 << (i - 1);
    if ((customer.completedSteps & bit) === 0) {
      redirect(`/onboarding/${i}`);
    }
  }

  redirect("/onboarding/5");
}
