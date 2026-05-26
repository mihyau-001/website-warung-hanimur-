import { NextResponse } from 'next/server';
// @ts-ignore
import bcrypt from 'bcryptjs';
// @ts-ignore
import { prisma } from '../../../../lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password, role } = body;

    if (!username || !password) {
      return NextResponse.json({ message: "Username dan password wajib diisi!" }, { status: 400 });
    }

    // Ambil target model penulisan database (Aman dari eror sensitivitas huruf kapital Prisma)
    const targetUser = prisma.User || prisma.user || (prisma as any).User || (prisma as any).user;

    // 1. Cek apakah username sudah ada di database MySQL
    const existingUser = await targetUser.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ message: "Username sudah digunakan!" }, { status: 400 });
    }

    // 2. Enkripsi password menggunakan bcryptjs sebelum disimpan
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Simpan data user / admin baru ke database MySQL via Prisma
    const newUser = await targetUser.create({
      data: {
        username,
        password: hashedPassword,
        role: role === 'ADMIN' ? 'ADMIN' : 'USER'
      }
    });

    return NextResponse.json({ 
      message: `Akun ${newUser.role} berhasil didaftarkan!`,
      user: { username: newUser.username, role: newUser.role } 
    }, { status: 201 });

  } catch (error: any) {
    console.error("Eror detail saat melakukan registrasi:", error);
    return NextResponse.json({ message: "Gagal melakukan registrasi", error: error.message }, { status: 500 });
  }
}