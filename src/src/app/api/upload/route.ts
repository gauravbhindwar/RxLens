import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { processPrescriptionWithAI } from '@/lib/ai';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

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
    
    const uniqueFileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;

    // Upload to Supabase Storage bucket named 'prescriptions'
    const { data, error } = await supabase.storage
      .from('prescriptions')
      .upload(uniqueFileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: false
      });

    if (error) {
      console.error("Supabase upload error:", error);
      return NextResponse.json({ error: 'Failed to upload image to storage' }, { status: 500 });
    }

    // Get the public URL for the uploaded file
    const { data: publicUrlData } = supabase.storage
      .from('prescriptions')
      .getPublicUrl(uniqueFileName);
      
    const publicPath = publicUrlData.publicUrl;

    // Create the DB record
    const prescription = await prisma.prescription.create({
      data: {
        originalImagePath: publicPath,
        createdById: (session.user as any).id,
        organizationId: (session.user as any).organizationId,
        status: 'REVIEW_REQUIRED',
      }
    });

    // Fire off async AI processing in background
    processPrescriptionWithAI(prescription.id, publicPath);

    return NextResponse.json({ success: true, prescriptionId: prescription.id, path: publicPath });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
