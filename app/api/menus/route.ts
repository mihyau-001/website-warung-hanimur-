import { NextResponse } from 'next/server';
// Menggunakan jalur relatif mundur 4 tingkat setelah folder menus dipindahkan ke app/api/
// @ts-ignore
import { prisma } from '../../../lib/prisma';

// 1. FUNGSI GET: Mengambil Seluruh Menu dari MySQL Database
export async function GET() {
  try {
    // Kebal Eror: Otomatis mendeteksi variasi nama model Prisma (Besar/Kecil/Jamak)
    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu || (prisma as any).menus;
    
    if (!targetModel) {
      throw new Error("Model 'menu' tidak ditemukan di objek prisma. Cek schema.prisma Anda.");
    }

    const menus = await targetModel.findMany();
    return NextResponse.json(menus, { status: 200 });

  } catch (error: any) {
    console.error("Gagal mengambil data menu dari MySQL:", error);
    return NextResponse.json({ 
      message: "Gagal mengambil data dari database", 
      error: error.message 
    }, { status: 500 });
  }
}

// 2. FUNGSI POST: Menambahkan Menu Baru ke MySQL Database
export async function POST(request: Request) {
  try {
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'ADMIN') {
      return NextResponse.json({ message: "Akses Ditolak!" }, { status: 403 });
    }

    const body = await request.json();
    const { name, category, price, description } = body;

    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu || (prisma as any).menus;
    
    const newMenu = await targetModel.create({
      data: {
        name,
        category,
        price: Number(price),
        description
      }
    });

    return NextResponse.json(newMenu, { status: 201 });
  } catch (error: any) {
    console.error("Gagal menyimpan menu baru ke MySQL:", error);
    return NextResponse.json({ 
      message: "Gagal menyimpan ke database", 
      error: error.message 
    }, { status: 500 });
  }
}