import { NextResponse } from 'next/server';

// FIKS IMPORT: Jalur relatif mundur 4 tingkat ke folder lib setelah folder [id] dipindahkan ke dalam api/menus
// @ts-ignore
import { prisma } from '../../../../lib/prisma';

// ==========================================
// 1. FUNGSI PUT (UNTUK UPDATE DATA MENU)
// ==========================================
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'ADMIN') {
      return NextResponse.json({ message: "Akses Ditolak!" }, { status: 403 });
    }

    const menuId = parseInt(params.id);
    if (isNaN(menuId)) {
      return NextResponse.json({ message: "ID Menu tidak valid!" }, { status: 400 });
    }

    const body = await request.json();
    const { name, description, price, category } = body;

    // Menggunakan akses braket adaptif agar kebal dari validasi strict skema tipe data Prisma
    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu || (prisma as any).menus;

    const updatedMenu = await targetModel.update({
      where: { 
        id: menuId 
      },
      data: {
        name,
        description,
        price: Number(price), // Menggunakan Number agar kebal jika input berupa float/decimal
        category
      }
    });

    return NextResponse.json(updatedMenu, { status: 200 });
  } catch (error: any) {
    console.error("Gagal mengupdate menu:", error);
    return NextResponse.json({ message: "Gagal memperbarui database", error: error.message }, { status: 500 });
  }
}

// ==========================================
// 2. FUNGSI DELETE (UNTUK HAPUS DATA MENU)
// ==========================================
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'ADMIN') {
      return NextResponse.json({ message: "Akses Ditolak!" }, { status: 403 });
    }

    const menuId = parseInt(params.id);
    if (isNaN(menuId)) {
      return NextResponse.json({ message: "ID Menu tidak valid!" }, { status: 400 });
    }

    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu || (prisma as any).menus;
    
    await targetModel.delete({
      where: { 
        id: menuId 
      }
    });

    return NextResponse.json({ message: "Menu berhasil dihapus" }, { status: 200 });
  } catch (error: any) {
    console.error("Gagal menghapus menu:", error);
    return NextResponse.json({ message: "Gagal menghapus dari database", error: error.message }, { status: 500 });
  }
}