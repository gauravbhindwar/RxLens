import { prisma } from './prisma';

export async function processPrescriptionWithAI(prescriptionId: string, imagePath: string) {
  try {
    // Simulate OCR and AI processing delay
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Mock OCR Text
    const rawOcrText = `Dr. A. Smith, MD
Cardiology Clinic
Date: 05 Aug 2026

Rx:
1. Tab Augmentin 625mg
   Sig: 1-0-1 x 5d PC
2. Cap Pan D
   Sig: 1-0-0 x 5d BBF

Signature: [Illegible]`;

    // Mock AI Summary
    const aiSummary = "Prescription containing two medications. Detected instructions include morning/night dosing for one medication after food, and morning dosing for the other before food.";

    // Update prescription with raw OCR and Summary
    await prisma.prescription.update({
      where: { id: prescriptionId },
      data: {
        rawOcrText,
        aiSummary,
        doctorName: "Dr. A. Smith",
        prescriptionDate: new Date("2026-08-05T00:00:00Z")
      }
    });

    // Mock Extracted Medications
    await prisma.medication.createMany({
      data: [
        {
          prescriptionId,
          name: "Augmentin",
          strength: "625 mg",
          dosage: "1 tablet",
          frequency: "Morning and night (1-0-1)",
          duration: "5 days",
          timing: "After food (PC)",
          status: "AI_GENERATED",
          confidence: 0.92
        },
        {
          prescriptionId,
          name: "Pan D",
          strength: "Standard",
          dosage: "1 capsule",
          frequency: "Morning (1-0-0)",
          duration: "5 days",
          timing: "Before breakfast (BBF)",
          status: "AI_GENERATED",
          confidence: 0.88
        }
      ]
    });

    console.log(`Successfully processed prescription ${prescriptionId}`);
  } catch (error) {
    console.error(`Error processing prescription ${prescriptionId}:`, error);
  }
}
