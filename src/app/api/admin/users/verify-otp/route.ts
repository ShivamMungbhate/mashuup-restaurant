import { NextRequest, NextResponse } from 'next/server';
import { prisma as globalPrisma } from '@/lib/prisma';
import { verifyAdminRequest } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const SUPER_ADMIN_EMAIL = 'shivammungbhate671@gmail.com';
const MAX_OTP_ATTEMPTS = 5;
const otpAttempts = new Map<string, number>();

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (admin.email?.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase()) {
    return NextResponse.json(
      { error: 'Only the Super Admin can verify and create admin accounts.' },
      { status: 403 }
    );
  }

  const prisma = (globalPrisma as any).adminOtp ? globalPrisma : new PrismaClient();

  try {
    const body = await req.json();
    const { name, email, password, code } = body;

    if (!email || !code || !name || !password) {
      return NextResponse.json(
        { error: 'Name, email, password, and OTP code are required.' },
        { status: 400 }
      );
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).toLowerCase().trim();
    const inputCode = String(code).trim();

    if (!cleanName) {
      return NextResponse.json(
        { error: 'Username / name cannot be empty.' },
        { status: 400 }
      );
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    // Check duplicate email or username (case-insensitive)
    const existingEmail = await prisma.adminUser.findUnique({ where: { email: cleanEmail } });
    if (existingEmail) {
      return NextResponse.json(
        { error: 'An admin user with this email already exists.' },
        { status: 400 }
      );
    }

    const existingName = await prisma.adminUser.findFirst({
      where: { name: { equals: cleanName, mode: 'insensitive' } },
    });
    if (existingName) {
      return NextResponse.json(
        { error: 'An admin user with this username already exists.' },
        { status: 400 }
      );
    }

    // Find OTP record
    const otpRecord = await prisma.adminOtp.findUnique({
      where: { email: cleanEmail },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: 'No OTP verification request found for this email. Please request a new code.' },
        { status: 400 }
      );
    }

    if (otpRecord.code.trim() !== inputCode) {
      const attempts = (otpAttempts.get(cleanEmail) || 0) + 1;
      if (attempts >= MAX_OTP_ATTEMPTS) {
        otpAttempts.delete(cleanEmail);
        await prisma.adminOtp.delete({ where: { email: cleanEmail } }).catch(() => {});
        return NextResponse.json(
          { error: 'Too many wrong OTP attempts. This OTP has been blocked. Please request a new code.' },
          { status: 429 }
        );
      }
      otpAttempts.set(cleanEmail, attempts);
      return NextResponse.json(
        { error: `Invalid OTP code. ${MAX_OTP_ATTEMPTS - attempts} attempt(s) remaining.` },
        { status: 400 }
      );
    }

    const nowTime = Date.now();
    const expireTime = new Date(otpRecord.expiresAt).getTime();
    if (nowTime > expireTime) {
      otpAttempts.delete(cleanEmail);
      return NextResponse.json(
        { error: 'OTP code has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    // Hash password & create admin
    const passwordHash = await bcrypt.hash(password, 10);

    const newAdmin = await prisma.adminUser.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Delete used OTP & clear attempts
    otpAttempts.delete(cleanEmail);
    await prisma.adminOtp.delete({ where: { email: cleanEmail } });

    console.log(`[Congratulations Email Sent to ${cleanEmail}]: Mashuup Admin account verified and created!`);

    return NextResponse.json({
      success: true,
      user: newAdmin,
      message: `Congratulations! ${cleanEmail} has been verified and added as an Admin user.`,
    });
  } catch (error: any) {
    console.error('Error verifying admin OTP:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to verify OTP and create admin user' },
      { status: 500 }
    );
  }
}
