import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import authMiddleware from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();
const adminOnly = [authMiddleware, requireRole('admin')];
const prisma = new PrismaClient();
const packageUploadDir = path.join(process.cwd(), 'uploads', 'packages');

if (!fs.existsSync(packageUploadDir)) {
  fs.mkdirSync(packageUploadDir, { recursive: true });
}

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, packageUploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '.jpg';
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Type untuk request body Package
interface CreatePackageBody {
  title: string;
  description: string;
  price: number; // Harga dalam Rupiah
  perPerson?: string;
  stock: number;
  image: string;
}

interface UpdatePackageBody {
  title?: string;
  description?: string;
  price?: number;
  perPerson?: string;
  stock?: number;
  image?: string;
}

/**
 * GET /api/packages
 * Mendapatkan semua paket catering
 * 
 * Contoh Response:
 * [
 *   {
 *     id: "abc123",
 *     title: "Paket Premium",
 *     description: "Menu lengkap untuk acara formal",
 *     price: 250000,
 *     perPerson: "per orang",
 *     stock: 75,
 *     image: "https://...",
 *     createdAt: "2026-05-20T...",
 *     updatedAt: "2026-05-20T..."
 *   }
 * ]
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const packages = await prisma.package.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: packages,
      count: packages.length
    });
  } catch (error) {
    console.error('Error fetching packages:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data paket',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/packages/:id
 * Mendapatkan detail satu paket berdasarkan ID
 * 
 * Contoh Response:
 * {
 *   success: true,
 *   data: { id, title, description, price, ... }
 * }
 */
/**
 * POST /api/packages/upload-image
 * Upload gambar paket, kembalikan URL path
 */
router.post('/upload-image', adminOnly, imageUpload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File gambar wajib diupload' });
    }
    const imageUrl = `/uploads/packages/${req.file.filename}`;
    return res.json({ success: true, message: 'Gambar berhasil diupload', data: { imageUrl } });
  } catch (error) {
    console.error('Error uploading package image:', error);
    return res.status(500).json({ success: false, message: 'Gagal upload gambar' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validasi input
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'ID paket harus disediakan'
      });
    }

    const packageData = await prisma.package.findUnique({
      where: { id }
    });

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: 'Paket tidak ditemukan'
      });
    }

    res.json({
      success: true,
      data: packageData
    });
  } catch (error) {
    console.error('Error fetching package detail:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail paket',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/packages
 * Membuat paket catering baru
 * 
 * Contoh Request Body:
 * {
 *   "title": "Paket Premium",
 *   "description": "Menu lengkap untuk acara formal",
 *   "price": 250000,
 *   "perPerson": "per orang",
 *   "stock": 75,
 *   "image": "https://example.com/image.jpg"
 * }
 * 
 * Contoh Response:
 * {
 *   success: true,
 *   message: "Paket berhasil dibuat",
 *   data: { id, title, ... }
 * }
 */
router.post('/', adminOnly, async (req: Request, res: Response) => {
  try {
    const body = req.body as CreatePackageBody;

    // Validasi input
    const validationError = validatePackageInput(body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const newPackage = await prisma.package.create({
      data: {
        title: body.title.trim(),
        description: body.description.trim(),
        price: body.price,
        perPerson: body.perPerson || 'per orang',
        stock: body.stock,
        image: body.image.trim()
      }
    });

    res.status(201).json({
      success: true,
      message: 'Paket berhasil dibuat',
      data: newPackage
    });
  } catch (error) {
    console.error('Error creating package:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal membuat paket',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * PUT /api/packages/:id
 * Update paket catering yang sudah ada
 * 
 * Contoh Request Body:
 * {
 *   "title": "Paket Premium Updated",
 *   "price": 260000,
 *   "stock": 50
 * }
 * 
 * Catatan: Field yang tidak disediakan tidak akan diubah
 */
router.put('/:id', adminOnly, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body as UpdatePackageBody;

    // Validasi input
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'ID paket harus disediakan'
      });
    }

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Minimal ada satu field yang harus diupdate'
      });
    }

    // Cek apakah paket ada
    const existingPackage = await prisma.package.findUnique({
      where: { id }
    });

    if (!existingPackage) {
      return res.status(404).json({
        success: false,
        message: 'Paket tidak ditemukan'
      });
    }

    // Prepare data untuk update (hanya field yang disediakan)
    const updateData: UpdatePackageBody = {};
    if (body.title) updateData.title = body.title.trim();
    if (body.description) updateData.description = body.description.trim();
    if (body.price) updateData.price = body.price;
    if (body.perPerson) updateData.perPerson = body.perPerson;
    if (body.stock !== undefined) updateData.stock = body.stock;
    if (body.image) updateData.image = body.image.trim();

    const updatedPackage = await prisma.package.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      message: 'Paket berhasil diupdate',
      data: updatedPackage
    });
  } catch (error) {
    console.error('Error updating package:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengupdate paket',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * DELETE /api/packages/:id
 * Menghapus paket catering
 * 
 * Contoh Response:
 * {
 *   success: true,
 *   message: "Paket berhasil dihapus"
 * }
 */
router.delete('/:id', adminOnly, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validasi input
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'ID paket harus disediakan'
      });
    }

    // Cek apakah paket ada
    const existingPackage = await prisma.package.findUnique({
      where: { id }
    });

    if (!existingPackage) {
      return res.status(404).json({
        success: false,
        message: 'Paket tidak ditemukan'
      });
    }

    // Jika masih ada order yang menggunakan paket ini, cancel delete
    const ordersUsingPackage = await prisma.order.findMany({
      where: { packageId: id }
    });

    if (ordersUsingPackage.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Tidak bisa menghapus paket ini karena masih ada ${ordersUsingPackage.length} pesanan yang menggunakannya`
      });
    }

    await prisma.package.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Paket berhasil dihapus'
    });
  } catch (error) {
    console.error('Error deleting package:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus paket',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Helper function: Validasi input Package
 */
function validatePackageInput(body: CreatePackageBody): string | null {
  if (!body.title || body.title.trim() === '') {
    return 'Judul paket tidak boleh kosong';
  }

  if (!body.description || body.description.trim() === '') {
    return 'Deskripsi paket tidak boleh kosong';
  }

  if (!body.price || body.price <= 0) {
    return 'Harga paket harus lebih dari 0';
  }

  const stock = Number(body.stock);
  if (Number.isNaN(stock) || stock < 1) {
    return 'Stok paket minimal 1';
  }

  if (!body.image || body.image.trim() === '') {
    return 'URL gambar paket tidak boleh kosong';
  }

  return null;
}

export default router;
