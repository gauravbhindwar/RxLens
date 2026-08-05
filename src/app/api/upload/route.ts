import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { processPrescriptionWithAI } from '@/lib/ai';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save locally
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (e) {
      // Ignore directory exists error
    }
    
    const uniqueFileName = `${Date.now()}-${file.name}`;
    const filePath = join(uploadDir, uniqueFileName);
    
    await writeFile(filePath, buffer);
    const publicPath = `/uploads/${uniqueFileName}`;

    // Create the DB record
    const prescription = await prisma.prescription.create({
      data: {
        originalImagePath: publicPath,
        createdById: (session.user as any).id,
        organizationId: (session.user as any).organizationId,
        status: 'REVIEW_REQUIRED',
      }
    });

    // Fire off async AI processing in background (fire and forget for this demo)
    processPrescriptionWithAI(prescription.id, publicPath);

    return NextResponse.json({ success: true, prescriptionId: prescription.id, path: publicPath });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
