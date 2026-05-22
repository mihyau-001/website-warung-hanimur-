// app/api/auth/login/route.js
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // Cari user berdasarkan username
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      return NextResponse.json({ message: "Username atau password salah!" }, { status: 401 });
    }

    // Verifikasi kecocokan password hasil enkripsi
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json({ message: "Username atau password salah!" }, { status: 401 });
    }

    // Mengembalikan data sukses login beserta status hak akses (Role)
    return NextResponse.json({
      message: "Login sukses!",
      user: { username: user.username, role: user.role }
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: "Terjadi kesalahan internal server", error: error.message }, { status: 500 });
  }
}