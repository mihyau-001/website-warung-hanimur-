import { NextResponse } from 'next/server';
// Menggunakan jalur relatif aman mundur 3 tingkat ke folder lib
// @ts-ignore
import { prisma } from '../../../lib/prisma'; 

// 1. FUNGSI GET: Mengambil Seluruh Menu dari MySQL Database
export async function GET() {
  try {
    // Menyesuaikan jika nama model di schema.prisma kamu menggunakan huruf besar 'Menu'
    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu;
    const menus = await targetModel.findMany();
    
    return NextResponse.json(menus, { status: 200 });
  } catch (error) {
    console.error("Gagal mengambil menu:", error);
    return NextResponse.json({ message: "Gagal mengambil data dari database" }, { status: 500 });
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

    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu;
    const newMenu = await targetModel.create({
      data: {
        name,
        category,
        price: Number(price),
        description
      }
    });

    return NextResponse.json(newMenu, { status: 201 });
  } catch (error) {
    console.error("Gagal menyimpan menu baru:", error);
    return NextResponse.json({ message: "Gagal menyimpan ke database" }, { status: 500 });
  }
}