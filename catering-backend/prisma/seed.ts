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
    const skipPackages = existingPackages.length > 0;
    if (skipPackages) {
      console.log(`⚠️  Database sudah ada ${existingPackages.length} paket. Lewati seed paket.\n`);
    }

    if (!skipPackages) {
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

    // ===== Pelanggan demo untuk login user =====
    const customerEmail = 'budi@catercase.com';
    const customerPlain = 'user123';
    const existingCustomer = await prisma.customer.findUnique({ where: { email: customerEmail } });
    if (existingCustomer) {
      console.log(`⚠️  Pelanggan demo (${customerEmail}) sudah ada.`);
    } else {
      const customerHashed = await bcrypt.hash(customerPlain, 10);
      await prisma.customer.create({
        data: {
          email: customerEmail,
          password: customerHashed,
          name: 'Budi Santoso',
          phone: '081234567890',
        },
      });
      console.log(`✅ Pelanggan demo dibuat: ${customerEmail}`);
    }

    // ===== Data demo pesanan, pembayaran, chat =====
    const budi = await prisma.customer.findUnique({ where: { email: customerEmail } });
    const premium = await prisma.package.findFirst({ where: { title: 'Paket Premium' } });
    const reguler = await prisma.package.findFirst({ where: { title: 'Paket Reguler' } });

    if (budi && premium && reguler) {
      const orderCount = await prisma.order.count();
      if (orderCount === 0) {
        const order1 = await prisma.order.create({
          data: {
            orderId: 'ORD-001',
            customerId: budi.id,
            packageId: premium.id,
            eventDate: new Date('2026-06-15'),
            portions: 50,
            address: 'Jl. Merdeka No. 10, Jakarta',
            paymentMethod: 'Transfer Bank',
            totalAmount: 250000 * 50,
            status: 'Menunggu Konfirmasi',
          },
        });
        await prisma.payment.create({
          data: {
            paymentId: 'PAY-001',
            orderId: order1.id,
            amount: order1.totalAmount,
            paymentMethod: 'Transfer Bank',
            status: 'Menunggu Upload',
          },
        });

        const order2 = await prisma.order.create({
          data: {
            orderId: 'ORD-002',
            customerId: budi.id,
            packageId: reguler.id,
            eventDate: new Date('2026-06-20'),
            portions: 30,
            address: 'Jl. Sudirman No. 5, Bandung',
            paymentMethod: 'COD',
            totalAmount: 150000 * 30,
            dpAmount: Math.round(150000 * 30 * 0.3),
            status: 'Dikonfirmasi',
          },
        });
        await prisma.payment.create({
          data: {
            paymentId: 'PAY-002',
            orderId: order2.id,
            amount: order2.totalAmount,
            dpAmount: order2.dpAmount,
            paymentMethod: 'COD',
            status: 'Menunggu Upload DP',
          },
        });

        await prisma.chatMessage.createMany({
          data: [
            {
              customerId: budi.id,
              sender: 'customer',
              message: 'Halo, saya ingin menanyakan tentang paket premium',
            },
            {
              customerId: budi.id,
              sender: 'admin',
              message: 'Selamat pagi! Tentu, ada yang bisa kami bantu?',
            },
            {
              customerId: budi.id,
              sender: 'customer',
              message: 'Apakah bisa tambah menu vegetarian?',
            },
          ],
        });
        console.log('✅ Data demo pesanan, pembayaran, dan chat ditambahkan.');
      } else {
        console.log(`⚠️  Sudah ada ${orderCount} pesanan, lewati seed pesanan.`);
      }
    }

    console.log('\n🎉 Seeding berhasil!\n');

  } catch (error) {
    console.error('❌ Error saat seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
