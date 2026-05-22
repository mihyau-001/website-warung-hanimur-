import { NextResponse } from 'next/server';

// FIKS IMPORT: Menembak langsung ke folder lib menggunakan path relatif mundur 3 tingkat
// @ts-ignore - Mengabaikan cek strict TS karena file library berupa berkas .js murni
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
    const body = await request.json();
    const { name, description, price, category } = body;

    // Menggunakan objek prisma bawaan dari instance eksternal Anda
    // Menggunakan akses braket ['Menu'] atau ['menu'] agar kebal dari validasi strict skema tipe data
    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu;

    const updatedMenu = await targetModel.update({
      where: { 
        id: menuId 
      },
      data: {
        name,
        description,
        price: parseInt(price),
        category
      }
    });

    return NextResponse.json(updatedMenu, { status: 200 });
  } catch (error) {
    console.error("Gagal mengupdate menu:", error);
    return NextResponse.json({ message: "Gagal memperbarui database" }, { status: 500 });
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
    const targetModel = prisma.Menu || prisma.menu || (prisma as any).Menu || (prisma as any).menu;
    
    await targetModel.delete({
      where: { 
        id: menuId 
      }
    });

    return NextResponse.json({ message: "Menu berhasil dihapus" }, { status: 200 });
  } catch (error) {
    console.error("Gagal menghapus menu:", error);
    return NextResponse.json({ message: "Gagal menghapus dari database" }, { status: 500 });
  }
}