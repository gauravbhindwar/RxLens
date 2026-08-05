import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "./review.module.css";
import { notFound, redirect } from "next/navigation";
import ReviewForm from "./ReviewForm";

export default async function ReviewWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || (session.user as any).accountType !== "CLINICAL") {
    redirect("/login");
  }

  const { id } = await params;
  const organizationId = (session.user as any).organizationId;

  const prescription = await prisma.prescription.findUnique({
    where: { id },
    include: {
      medications: true,
      patient: true,
    }
  });

  if (!prescription) return notFound();

  // Tenant isolation check
  if (prescription.organizationId && prescription.organizationId !== organizationId) {
    return <div className={styles.container}>Unauthorized access to this record.</div>;
  }

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Prescription Review Workspace</h1>
          <p className={styles.subtitle}>
            Uploaded {new Date(prescription.createdAt).toLocaleString()} • Status: 
            <span className={`${styles.statusBadge} ${prescription.status === 'VERIFIED' ? styles.statusVerified : styles.statusReview}`} style={{ marginLeft: '0.5rem' }}>
              {prescription.status.replace('_', ' ')}
            </span>
          </p>
        </div>
      </header>

      <ReviewForm prescription={prescription} />
    </div>
  );
}
