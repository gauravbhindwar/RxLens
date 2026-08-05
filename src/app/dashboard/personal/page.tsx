import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "./personal.module.css";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function PersonalDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  // Get patient ID
  const patient = await prisma.patient.findFirst({
    where: { userId: session.user.id },
  });

  if (!patient) {
    return <div className={styles.container}>Patient profile not found.</div>;
  }

  const prescriptions = await prisma.prescription.findMany({
    where: { patientId: patient.id },
    include: {
      organization: true,
      medications: true
    },
    orderBy: { createdAt: 'desc' }
  });

  const totalMeds = prescriptions.reduce((acc, curr) => acc + curr.medications.length, 0);

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>My Medical Records</h1>
          <p className={styles.subtitle}>Welcome back, {patient.name}</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.1s' }}>
          <span className={styles.statLabel}>Total Prescriptions</span>
          <span className={`${styles.statValue} glow-text`}>{prescriptions.length}</span>
        </div>
        <div className={`${styles.statCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.2s' }}>
          <span className={styles.statLabel}>Total Medications</span>
          <span className={`${styles.statValue} glow-text`}>{totalMeds}</span>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Recent Prescriptions</h2>
        
        {prescriptions.length === 0 ? (
          <div className={`${styles.emptyState} glass-panel`}>
            No prescriptions found in your record.
          </div>
        ) : (
          <div className={styles.prescriptionList}>
            {prescriptions.map((rx, idx) => (
              <div 
                key={rx.id} 
                className={`${styles.prescriptionCard} glass-panel animate-slide-up`} 
                style={{ animationDelay: `${0.2 + idx * 0.1}s` }}
              >
                <div className={styles.prescriptionInfo}>
                  <div className={styles.hospitalName}>
                    {rx.organization?.name || "Independent Clinic"}
                  </div>
                  <div className={styles.doctorName}>Dr. {rx.doctorName || "Unknown"}</div>
                  <div className={styles.date}>
                    {new Date(rx.prescriptionDate || rx.createdAt).toLocaleDateString(undefined, { 
                      year: 'numeric', month: 'long', day: 'numeric' 
                    })}
                  </div>
                </div>
                <div className={styles.medBadge}>
                  {rx.medications.length} {rx.medications.length === 1 ? 'Medication' : 'Medications'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
