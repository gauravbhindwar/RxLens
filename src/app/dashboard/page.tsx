import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const accountType = (session.user as any).accountType;

  if (accountType === "CLINICAL") {
    redirect("/dashboard/clinical");
  } else {
    redirect("/dashboard/personal");
  }
}
