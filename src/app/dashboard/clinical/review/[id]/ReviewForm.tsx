"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./review.module.css";
import { Trash2, Plus } from "lucide-react";

export default function ReviewForm({ prescription }: { prescription: any }) {
  const router = useRouter();
  
  // Local state for editable fields
  const [patientId, setPatientId] = useState(prescription.patientId || "");
  const [medications, setMedications] = useState(prescription.medications || []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isVerified = prescription.status === "VERIFIED";

  const handleMedChange = (index: number, field: string, value: string) => {
    const newMeds = [...medications];
    newMeds[index] = { ...newMeds[index], [field]: value };
    setMedications(newMeds);
  };

  const addMedication = () => {
    setMedications([...medications, { name: "", dosage: "", instructions: "" }]);
  };

  const removeMedication = (index: number) => {
    const newMeds = [...medications];
    newMeds.splice(index, 1);
    setMedications(newMeds);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/prescriptions/${prescription.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          medications,
        }),
      });

      if (!res.ok) throw new Error("Failed to verify");
      
      router.push("/dashboard/clinical");
      router.refresh();
    } catch (err) {
      alert("Error verifying prescription");
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${styles.workspace} animate-slide-up`}>
      {/* Left side: Original Image */}
      <div className={`${styles.panel} glass-panel`}>
        <h2 className={styles.panelTitle}>Original Prescription</h2>
        <div className={styles.imageContainer}>
          <img 
            src={prescription.imageUrl} 
            alt="Handwritten prescription" 
            className={styles.prescriptionImage}
          />
        </div>
      </div>

      {/* Right side: AI Extraction & Editing */}
      <div className={`${styles.panel} glass-panel`}>
        <h2 className={styles.panelTitle}>
          {isVerified ? "Verified Information" : "AI Extraction Review"}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className={styles.formGroup}>
            <label>Patient ID / Identifier</label>
            <input
              className={styles.input}
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              disabled={isVerified}
              required
              placeholder="Enter patient ID to link record..."
            />
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>
              Medications
            </label>
            <div className={styles.medicationList}>
              {medications.map((med: any, index: number) => (
                <div key={index} className={styles.medicationItem}>
                  <input
                    className={styles.input}
                    placeholder="Medicine Name"
                    value={med.name || ""}
                    onChange={(e) => handleMedChange(index, "name", e.target.value)}
                    disabled={isVerified}
                    required
                  />
                  <input
                    className={styles.input}
                    placeholder="Dosage"
                    value={med.dosage || ""}
                    onChange={(e) => handleMedChange(index, "dosage", e.target.value)}
                    disabled={isVerified}
                  />
                  <input
                    className={styles.input}
                    placeholder="Instructions"
                    value={med.instructions || ""}
                    onChange={(e) => handleMedChange(index, "instructions", e.target.value)}
                    disabled={isVerified}
                  />
                  {!isVerified && (
                    <button type="button" className={styles.removeBtn} onClick={() => removeMedication(index)}>
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            {!isVerified && (
              <button type="button" className={styles.addBtn} onClick={addMedication}>
                <Plus size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                Add Medication
              </button>
            )}
          </div>

          {!isVerified && (
            <div className={styles.actions}>
              <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                {isSubmitting ? "Verifying..." : "Verify & Save to Record"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
