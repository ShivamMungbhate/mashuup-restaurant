import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAdminRequest } from '@/lib/auth';
import bcrypt from 'bcryptjs';

// The one super admin who can add and delete admins.
// Change this when the owner takes over.
const SUPER_ADMIN_EMAIL = 'shivammungbhate671@gmail.com';

function isSuperAdminEmail(email?: string) {
  return email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

// Also checks the database, so a deleted admin's old session is refused here
async function getActiveAdmin(req: NextRequest) {
  const session = await verifyAdminRequest(req);
  if (!session) return null;

  return prisma.adminUser.findUnique({
    where: { id: session.id },
    select: { id: true, email: true },
  });
}

export async function GET(req: NextRequest) {
  try {
    const admin = await getActiveAdmin(req);
    if (!admin) return fail('Unauthorized', 401);

    const users = await prisma.adminUser.findMany({
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({
      users,
      currentAdminId: admin.id,
      isSuperAdmin: isSuperAdminEmail(admin.email),
    });
  } catch (error) {
    console.error('Error loading admin users:', error);
    return fail('Failed to load admin users.', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getActiveAdmin(req);
    if (!admin) return fail('Unauthorized', 401);

    if (!isSuperAdminEmail(admin.email)) {
      return fail('Only the Super Admin can add admins.', 403);
    }

    const { name, email, password } = await req.json();

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return fail('Username, email, and password are required.', 400);
    }

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    if (!/^[A-Za-z0-9 .-]{3,30}$/.test(cleanName)) {
      return fail('Username must be 3-30 letters, numbers, spaces, dots or hyphens.', 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return fail('Enter a valid email address.', 400);
    }

    if (password.length < 8) {
      return fail('Password must be at least 8 characters.', 400);
    }

    const existing = await prisma.adminUser.findFirst({
      where: {
        OR: [
          { email: cleanEmail },
          { name: { equals: cleanName, mode: 'insensitive' } },
        ],
      },
    });
    if (existing) {
      return fail('This email or username is already in use.', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin = await prisma.adminUser.create({
      data: { name: cleanName, email: cleanEmail, passwordHash },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    return NextResponse.json({ success: true, user: newAdmin });
  } catch (error) {
    console.error('Error creating admin user:', error);
    return fail('Failed to create admin user.', 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getActiveAdmin(req);
    if (!admin) return fail('Unauthorized', 401);

    if (!isSuperAdminEmail(admin.email)) {
      return fail('Only the Super Admin can delete admin accounts.', 403);
    }

    const id = new URL(req.url).searchParams.get('id');
    if (!id) return fail('User ID is required', 400);

    if (id === admin.id) {
      return fail('You cannot delete your own account.', 400);
    }

    const totalAdmins = await prisma.adminUser.count();
    if (totalAdmins <= 1) {
      return fail('Cannot delete the only remaining admin account.', 400);
    }

    await prisma.adminUser.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Admin user removed successfully' });
  } catch (error) {
    console.error('Error deleting admin user:', error);
    return fail('Failed to delete admin user', 500);
  }
}