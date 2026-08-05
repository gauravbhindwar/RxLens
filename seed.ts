import { PrismaClient } from './generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pkg from 'pg';
const { Pool } = pkg;

import 'dotenv/config';

async function seed() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  console.log('Starting seed...');

  try {
    let org = await prisma.organization.findFirst({ where: { name: 'Demo Hospital' } });
    if (!org) {
      org = await prisma.organization.create({
        data: {
          name: 'Demo Hospital',
        },
      });
    }

    const docUser = await prisma.user.upsert({
      where: { email: 'doctor@hospital.com' },
      update: {},
      create: {
        email: 'doctor@hospital.com',
        name: 'Dr. John Smith',
        password: 'password', // plaintext for demo (NextAuth uses plaintext check in dummy provider)
        accountType: 'CLINICAL',
        role: 'DOCTOR',
        organizationId: org.id,
      },
    });

    const patientUser = await prisma.user.upsert({
      where: { email: 'patient@example.com' },
      update: {},
      create: {
        email: 'patient@example.com',
        name: 'Jane Doe',
        password: 'password',
        accountType: 'PERSONAL',
        role: 'USER',
      },
    });

    const patientRecord = await prisma.patient.upsert({
      where: { id: 'test-patient-id' },
      update: {},
      create: {
        id: 'test-patient-id',
        name: 'Jane Doe',
        dob: new Date('1990-01-01'),
        gender: 'FEMALE',
        userId: patientUser.id,
        organizationId: org.id,
      },
    });

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Seed failed:', error);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

seed();
