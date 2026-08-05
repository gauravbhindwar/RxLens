import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={`${styles.hero} animate-slide-up`}>
        <h1 className={`${styles.title} glow-text`}>RxLens</h1>
        <p className={styles.subtitle}>
          AI-powered prescription understanding and secure medical record platform for modern healthcare.
        </p>
        <div className={styles.actions}>
          <Link href="/login" className={styles.buttonPrimary}>
            Get Started
          </Link>
          <Link href="#features" className={styles.buttonSecondary}>
            Learn More
          </Link>
        </div>
      </div>

      <div className={styles.features} id="features">
        <div className={`${styles.featureCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.1s' }}>
          <div className={styles.featureIcon}>✦</div>
          <h3 className={styles.featureTitle}>AI Extraction</h3>
          <p className={styles.featureDesc}>Instantly extract medications, dosages, and instructions from handwritten prescriptions using advanced OCR.</p>
        </div>
        
        <div className={`${styles.featureCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.2s' }}>
          <div className={styles.featureIcon}>⟡</div>
          <h3 className={styles.featureTitle}>Unified Records</h3>
          <p className={styles.featureDesc}>Securely organize and search through historical prescriptions for both patients and clinicians.</p>
        </div>

        <div className={`${styles.featureCard} glass-panel animate-slide-up`} style={{ animationDelay: '0.3s' }}>
          <div className={styles.featureIcon}>✧</div>
          <h3 className={styles.featureTitle}>Human-in-the-Loop</h3>
          <p className={styles.featureDesc}>Clinicians can easily review and correct AI outputs before verifying them into the permanent medical record.</p>
        </div>
      </div>
    </main>
  );
}
