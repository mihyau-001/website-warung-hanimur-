// app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, password, role } = body;

    if (!username || !password) {
      return NextResponse.json({ message: "Username dan password wajib diisi!" }, { status: 400 });
    }

    // Cek apakah username sudah ada di database
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ message: "Username sudah digunakan!" }, { status: 400 });
    }

    // Enkripsi password menggunakan bcryptjs
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan user baru ke database MySQL
    const newUser = await prisma.user.create({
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

  } catch (error) {
    return NextResponse.json({ message: "Gagal melakukan registrasi", error: error.message }, { status: 500 });
  }
}