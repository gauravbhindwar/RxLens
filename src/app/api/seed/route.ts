import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const existing = await prisma.user.findFirst();
    if (existing) {
      return NextResponse.json({ message: 'Already seeded' });
    }

    const org = await prisma.organization.create({
      data: { name: 'City Hospital' }
    });
    
    await prisma.user.create({
      data: {
        email: 'doctor@hospital.com',
        password: 'password',
        name: 'Dr. John Doe',
        role: 'DOCTOR',
        accountType: 'CLINICAL',
        organizationId: org.id
      }
    });

    await prisma.user.create({
      data: {
        email: 'patient@example.com',
        password: 'password',
        name: 'Jane Patient',
        role: 'USER',
        accountType: 'PERSONAL'
      }
    });

    return NextResponse.json({ message: 'Seeded successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
