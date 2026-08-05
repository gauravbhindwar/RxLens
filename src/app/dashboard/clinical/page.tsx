import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "./clinical.module.css";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Upload } from "lucide-react";

export default async function ClinicalDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  // Get user (doctor)
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    return <div className={styles.container}>User profile not found.</div>;
  }

  const prescriptions = await prisma.prescription.findMany({
    where: { createdById: user.id },
    include: {
      patient: true,
      medications: true
    },
    orderBy: { createdAt: 'desc' }
  });

  const pendingReview = prescriptions.filter(rx => rx.status === 'REVIEW_REQUIRED').length;

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Clinical Dashboard</h1>
          <p className={styles.subtitle}>Welcome back, Dr. {user.name}</p>
        </div>
        <Link href="/dashboard/clinical/prescriptions/new" className={styles.uploadBtn}>
          <Upload size={18} />
          New Prescription
        </Link>
      </div>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.1s' }}>
          <span className={styles.statLabel}>Total Patients Seen</span>
          <span className={`${styles.statValue} glow-text`}>
            {new Set(prescriptions.filter(p => p.patientId).map(p => p.patientId)).size}
          </span>
        </div>
        <div className={`${styles.statCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.2s' }}>
          <span className={styles.statLabel}>Prescriptions Issued</span>
          <span className={`${styles.statValue} glow-text`}>{prescriptions.length}</span>
        </div>
        <div className={`${styles.statCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.3s' }}>
          <span className={styles.statLabel}>Pending Reviews</span>
          <span className={styles.statValue} style={{ color: pendingReview > 0 ? 'var(--warning)' : 'var(--text-main)' }}>
            {pendingReview}
          </span>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Recent Prescriptions</h2>
        
        {prescriptions.length === 0 ? (
          <div className={`${styles.emptyState} glass-panel`}>
            No prescriptions recorded yet. Click "New Prescription" to start.
          </div>
        ) : (
          <div className={styles.grid}>
            {prescriptions.map((rx, idx) => (
              <div 
                key={rx.id} 
                className={`${styles.rxCard} glass-panel animate-slide-up`} 
                style={{ animationDelay: `${0.2 + idx * 0.1}s` }}
              >
                <div className={styles.rxHeader}>
                  <div>
                    <div className={styles.patientName}>{rx.patient?.name || "Unknown Patient"}</div>
                    <div className={styles.rxDate}>
                      {new Date(rx.prescriptionDate || rx.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className={`${styles.rxStatus} ${rx.status === 'VERIFIED' ? styles.statusVerified : styles.statusReview}`}>
                    {rx.status.replace('_', ' ')}
                  </div>
                </div>
                
                <div className={styles.rxMeds}>
                  {rx.medications.length} Medications
                </div>
                
                <div className={styles.rxAction}>
                  {rx.status === 'REVIEW_REQUIRED' ? (
                    <Link href={`/dashboard/clinical/review/${rx.id}`} className={styles.reviewLink}>
                      Review AI Extraction
                    </Link>
                  ) : (
                    <Link href={`/dashboard/clinical/review/${rx.id}`} className={styles.viewLink}>
                      View Details
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
