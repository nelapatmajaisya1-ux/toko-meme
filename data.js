/* =========================================================
   TOKO BEAUTY MEYSHA — data.js
   Simulasi Database berbasis localStorage untuk GitHub Pages
   ========================================================= */

const DB_KEY = 'meysha_beauty_db_v1';

const DEFAULT_DB = {
  settings: {
    storeName: 'Toko Beauty Meysha',
    tagline: 'Cantik Alami & Glowing Setiap Hari',
    phone: '0812-3456-7890',
    email: 'cs@meyshabeauty.test',
    address: 'Jl. Khatib Sulaiman No. 88, Padang',
    shippingRatePerKg: 12000,
    bankInfo: 'BCA 1234567890 a/n Toko Beauty Meysha | DANA/OVO: 0812-3456-7890'
  },
  users: [
    {
      id: 1,
      name: 'Admin Meysha',
      email: 'admin@meysha.test',
      password: 'password',
      role: 'admin',
      status: 'active',
      phone: '0812-0000-0001',
      addresses: []
    },
    {
      id: 2,
      name: 'Nadia Putri',
      email: 'pelanggan@meysha.test',
      password: 'password',
      role: 'customer',
      status: 'active',
      phone: '0812-9999-0002',
      addresses: [
        {
          id: 1,
          label: 'Rumah',
          recipient: 'Nadia Putri',
          phone: '0812-9999-0002',
          fullAddress: 'Jl. Sudirman No. 15, Lubuk Begalung, Padang, Sumatera Barat',
          isDefault: true
        }
      ]
    }
  ],
  categories: [
    { id: 1, name: 'Skincare', icon: '🧴' },
    { id: 2, name: 'Makeup', icon: '💄' },
    { id: 3, name: 'Bodycare', icon: '🛁' },
    { id: 4, name: 'Fragrance', icon: '🌸' },
    { id: 5, name: 'Beauty Tools', icon: '🖌️' }
  ],
  products: [
    {
      id: 101,
      sku: 'MS-SK-001',
      name: 'Meysha Glow Niacinamide 10% Serum',
      category: 'Skincare',
      brand: 'Meysha Glow',
      price: 125000,
      discountPrice: 89000,
      weight: 120,
      sold: 412,
      rating: 4.9,
      isFlashSale: true,
      isFeatured: true,
      active: true,
      image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
      description: 'Serum pencerah dengan Niacinamide 10% + Zinc untuk menyamarkan noda hitam, mengontrol minyak berlebih, dan membuat kulit tampak lebih glowing dalam 14 hari.',
      variants: [
        { sku: 'MS-SK-001-20', label: '20ml (Travel Size)', stock: 35, priceAdj: 0 },
        { sku: 'MS-SK-001-50', label: '50ml (Full Size)', stock: 22, priceAdj: 45000 }
      ]
    },
    {
      id: 102,
      sku: 'MS-MK-002',
      name: 'Velvet Matte Lip Cream Longlasting',
      category: 'Makeup',
      brand: 'Meysha Beauty',
      price: 75000,
      discountPrice: 49000,
      weight: 80,
      sold: 890,
      rating: 4.8,
      isFlashSale: true,
      isFeatured: true,
      active: true,
      image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
      description: 'Lip cream dengan hasil akhir velvet matte yang ringan di bibir, transferproof, dan diperkaya Vitamin E agar bibir tetap lembap sepanjang hari.',
      variants: [
        { sku: 'MS-MK-002-01', label: '01 Rose Nude', stock: 40, priceAdj: 0 },
        { sku: 'MS-MK-002-02', label: '02 Terracotta', stock: 28, priceAdj: 0 },
        { sku: 'MS-MK-002-03', label: '03 Berry Red', stock: 18, priceAdj: 0 }
      ]
    },
    {
      id: 103,
      sku: 'MS-MK-003',
      name: 'Flawless Luminous Cushion SPF 50+',
      category: 'Makeup',
      brand: 'Meysha Beauty',
      price: 165000,
      discountPrice: 129000,
      weight: 150,
      sold: 530,
      rating: 4.9,
      isFlashSale: true,
      isFeatured: true,
      active: true,
      image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
      description: 'Cushion dengan medium-to-full coverage yang tahan hingga 12 jam, hasil akhir satin natural, dan dilengkapi perlindungan SPF 50+ PA++++.',
      variants: [
        { sku: 'MS-MK-003-IV', label: '01 Ivory', stock: 20, priceAdj: 0 },
        { sku: 'MS-MK-003-NT', label: '02 Natural Beige', stock: 30, priceAdj: 0 },
        { sku: 'MS-MK-003-SD', label: '03 Warm Sand', stock: 15, priceAdj: 0 }
      ]
    },
    {
      id: 104,
      sku: 'MS-SK-004',
      name: 'Hydra Ceramide Gel Moisturizer',
      category: 'Skincare',
      brand: 'Meysha Glow',
      price: 110000,
      discountPrice: 92000,
      weight: 180,
      sold: 280,
      rating: 4.8,
      isFlashSale: false,
      isFeatured: true,
      active: true,
      image: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=600&q=80',
      description: 'Pelembap bertekstur gel ringan dengan 5X Ceramide dan Hyaluronic Acid untuk memperbaiki skin barrier serta mengunci kelembapan kulit.',
      variants: [
        { sku: 'MS-SK-004-30', label: '30g Jar', stock: 25, priceAdj: 0 },
        { sku: 'MS-SK-004-50', label: '50g Jar', stock: 12, priceAdj: 35000 }
      ]
    },
    {
      id: 105,
      sku: 'MS-BD-005',
      name: 'Sakura Brightening Body Lotion',
      category: 'Bodycare',
      brand: 'Meysha Body',
      price: 85000,
      discountPrice: 65000,
      weight: 300,
      sold: 315,
      rating: 4.7,
      isFlashSale: true,
      isFeatured: false,
      active: true,
      image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80',
      description: 'Body lotion dengan ekstrak bunga sakura dan niacinamide yang cepat meresap, mencerahkan kulit kusam, dan meninggalkan wangi lembut tahan lama.',
      variants: [
        { sku: 'MS-BD-005-250', label: '250ml Bottle', stock: 50, priceAdj: 0 }
      ]
    },
    {
      id: 106,
      sku: 'MS-FR-006',
      name: 'Sweet Peony Eau De Parfum',
      category: 'Fragrance',
      brand: 'Meysha Scent',
      price: 185000,
      discountPrice: 149000,
      weight: 220,
      sold: 198,
      rating: 4.9,
      isFlashSale: false,
      isFeatured: true,
      active: true,
      image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
      description: 'Parfum floral manis dengan perpaduan notes peony, pear, dan vanilla musk. Ketahanan aroma hingga 8-10 jam untuk aktivitas harian maupun pesta.',
      variants: [
        { sku: 'MS-FR-006-30', label: '30ml', stock: 16, priceAdj: 0 },
        { sku: 'MS-FR-006-50', label: '50ml', stock: 8, priceAdj: 55000 }
      ]
    },
    {
      id: 107,
      sku: 'MS-TL-007',
      name: 'Soft Bristle Makeup Brush Set (8 pcs)',
      category: 'Beauty Tools',
      brand: 'Meysha Tools',
      price: 99000,
      discountPrice: 72000,
      weight: 250,
      sold: 145,
      rating: 4.8,
      isFlashSale: false,
      isFeatured: false,
      active: true,
      image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
      description: 'Set kuas makeup 8 buah dengan bulu sintetis super lembut, tidak mudah rontok, dan dilengkapi pouch cantik bernuansa rose pink.',
      variants: [
        { sku: 'MS-TL-007-PK', label: 'Rose Pink', stock: 24, priceAdj: 0 }
      ]
    },
    {
      id: 108,
      sku: 'MS-SK-008',
      name: 'UV Shield Aqua Sunscreen SPF 50',
      category: 'Skincare',
      brand: 'Meysha Glow',
      price: 69000,
      discountPrice: 54000,
      weight: 100,
      sold: 640,
      rating: 4.9,
      isFlashSale: true,
      isFeatured: true,
      active: true,
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
      description: 'Sunscreen bertekstur water-gel tanpa white cast, tidak perih di mata, cocok untuk kulit berminyak dan sensitif.',
      variants: [
        { sku: 'MS-SK-008-40', label: '40ml Tube', stock: 45, priceAdj: 0 }
      ]
    }
  ],
  coupons: [
    { code: 'MEYSHA10', type: 'percent', value: 10, minSpend: 100000, active: true },
    { code: 'CANTIK20K', type: 'fixed', value: 20000, minSpend: 150000, active: true }
  ],
  carts: {}, // { userId: [{ productId, variantSku, variantLabel, qty }] }
  wishlists: {}, // { userId: [productId, ...] }
  orders: [],
  reviews: [
    {
      id: 1,
      productId: 101,
      userName: 'Siti Aisyah',
      rating: 5,
      comment: 'Serumnya cepat meresap dan bikin bekas jerawat memudar dalam 2 minggu!',
      createdAt: '2026-12-10'
    },
    {
      id: 2,
      productId: 102,
      userName: 'Rani Wijaya',
      rating: 5,
      comment: 'Shade Rose Nude cantik banget, ringan dipakai seharian.',
      createdAt: '2026-12-12'
    }
  ]
};

function getDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function resetDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
}

function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}