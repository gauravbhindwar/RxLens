import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).accountType !== 'CLINICAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medications } = await request.json();
    const prescriptionId = params.id;
    const organizationId = (session.user as any).organizationId;

    // Verify ownership
    const prescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId }
    });

    if (!prescription || prescription.organizationId !== organizationId) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    // Use a transaction to update everything safely
    await prisma.$transaction(async (tx) => {
      // Update each medication
      for (const med of medications) {
        await tx.medication.update({
          where: { id: med.id },
          data: {
            name: med.name,
            strength: med.strength,
            dosage: med.dosage,
            frequency: med.frequency,
            timing: med.timing,
            duration: med.duration,
            status: med.status === 'AI_GENERATED' ? 'VERIFIED' : 'USER_CORRECTED'
          }
        });
      }

      // Mark prescription as VERIFIED
      await tx.prescription.update({
        where: { id: prescriptionId },
        data: { status: 'VERIFIED' }
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          action: 'PRESCRIPTION_VERIFIED',
          actorId: (session.user as any).id,
          entity: 'PRESCRIPTION',
          entityId: prescriptionId,
          organizationId: organizationId,
          metadata: JSON.stringify({ updatedMedicationsCount: medications.length })
        }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Approval error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
