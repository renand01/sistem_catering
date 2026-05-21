import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

/**
 * Script untuk seeding data awal ke database
 * Menambahkan 3 paket catering sample
 * 
 * Cara jalankan:
 * npx ts-node prisma/seed.ts
 * atau
 * tsx prisma/seed.ts
 */

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Mulai seeding data...\n');

  try {
    // Cek apakah sudah ada data, jika sudah jangan seed lagi
    const existingPackages = await prisma.package.findMany();
    if (existingPackages.length > 0) {
      console.log(`⚠️  Database sudah ada ${existingPackages.length} paket. Membatalkan seed.\n`);
      return;
    }

    // Seed 3 paket catering
    const packages = [
      {
        title: 'Paket Premium',
        description: 'Menu lengkap untuk acara formal dengan hidangan premium pilihan',
        price: 250000, // Rp 250.000
        perPerson: 'per orang',
        stock: 75,
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop'
      },
      {
        title: 'Paket Reguler',
        description: 'Menu standar dengan variasi hidangan yang menarik dan lezat',
        price: 150000, // Rp 150.000
        perPerson: 'per orang',
        stock: 42,
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop'
      },
      {
        title: 'Paket Ekonomis',
        description: 'Menu hemat dengan kualitas terjaga untuk berbagai acara',
        price: 85000, // Rp 85.000
        perPerson: 'per orang',
        stock: 15,
        image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&h=600&fit=crop'
      }
    ];

    // Tambah paket satu per satu
    for (const pkg of packages) {
      const created = await prisma.package.create({
        data: pkg
      });
      console.log(`✅ Paket "${created.title}" berhasil ditambahkan (ID: ${created.id})`);
    }

    // ===== Admin default untuk testing login =====
    const adminEmail = 'admin@catercase.com';
    const adminPlain = 'admin123';
    const existingAdmin = await prisma.admin.findUnique({ where: { email: adminEmail } });
    if (existingAdmin) {
      console.log(`⚠️  Admin default (${adminEmail}) sudah ada, tidak menambah.`);
    } else {
      const hashed = await bcrypt.hash(adminPlain, 10);
      const createdAdmin = await prisma.admin.create({
        data: {
          email: adminEmail,
          password: hashed,
          name: 'Admin CaterCase'
        }
      });
      console.log(`✅ Admin default dibuat: ${createdAdmin.email}`);
    }

    console.log('\n🎉 Seeding berhasil! Database sudah punya 3 paket sample.\n');

  } catch (error) {
    console.error('❌ Error saat seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
