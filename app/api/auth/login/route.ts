import { NextResponse } from 'next/server';
// Mengimpor library bcrypt secara resmi untuk memproses verifikasi enkripsi password
import bcrypt from 'bcryptjs'; 
// @ts-ignore
import { prisma } from '../../../../lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // 1. Ambil target model penulisan database (Mencegah eror sensitivitas huruf kapital Prisma)
    const targetUser = prisma.User || prisma.user || (prisma as any).User || (prisma as any).user;

    // 2. Cari user berdasarkan username di database MySQL
    const user = await targetUser.findUnique({ where: { username } });
    if (!user) {
      return NextResponse.json({ message: "Username atau password salah!" }, { status: 401 });
    }

    // 3. Verifikasi kecocokan password mentah dari form dengan password terenkripsi di database
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json({ message: "Username atau password salah!" }, { status: 401 });
    }

    // 4. Mengembalikan data sukses login beserta status hak akses (Role)
    return NextResponse.json({
      message: "Login sukses!",
      user: { username: user.username, role: user.role }
    }, { status: 200 });

  } catch (error: any) {
    console.error("Eror detail pada internal server login:", error);
    return NextResponse.json({ message: "Terjadi kesalahan internal server", error: error.message }, { status: 500 });
  }
}