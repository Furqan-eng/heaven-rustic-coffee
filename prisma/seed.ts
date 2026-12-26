import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type BadgeType = "FAVORIT" | "REKOMENDASI" | null;

interface SeedMenuItem {
  name: string;
  price: number;
  badge?: BadgeType;
  note?: string;
}

interface SeedCategory {
  name: string;
  slug: string;
  defaultImage: string;
  items: SeedMenuItem[];
}

const CATEGORIES: SeedCategory[] = [
  {
    name: "Sarapan Pagi",
    slug: "sarapan-pagi",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Nasi Kuning Telur", price: 17000 },
      { name: "Nasi Kuning Ayam Rendang", price: 20000 },
      { name: "Lontong Telur", price: 17000 },
      { name: "Lontong Ayam Rendang", price: 20000 },
    ],
  },
  {
    name: "Nasi Ayam",
    slug: "nasi-ayam",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Ayam Kremes", price: 33000, badge: "FAVORIT" },
      { name: "Ayam Bakar Solo", price: 35000, badge: "FAVORIT" },
      { name: "Ayam Goreng Cabe Ijo", price: 33000 },
      { name: "Ayam Goreng Matah", price: 33000 },
      { name: "Ayam Goreng Sambal Bawang", price: 33000 },
      { name: "Ayam Crispy Mentai", price: 35000, badge: "REKOMENDASI" },
      { name: "Ayam Crispy Matah", price: 33000 },
      { name: "Ayam Crispy Cabe Ijo", price: 33000 },
      { name: "Taichan Oseng", price: 40000 },
    ],
  },
  {
    name: "Mie & Spaghetti",
    slug: "mie-spaghetti",
    defaultImage: "/uploads/makanan-pasta.webp",
    items: [
      { name: "Bihun Goreng Seafood", price: 32000, badge: "FAVORIT" },
      { name: "Kwetiau Goreng Seafood", price: 32000 },
      { name: "Kwetiau Sapi Lada Hitam", price: 35000 },
      { name: "Kwetiau Kuah", price: 33000 },
      { name: "Spaghetti Bolognese", price: 32000 },
      { name: "Spaghetti Aglio Olio", price: 32000 },
    ],
  },
  {
    name: "Ala Carte",
    slug: "ala-carte",
    defaultImage: "/uploads/makanan-pasta.webp",
    items: [
      { name: "Cumi Telur Asin", price: 35000 },
      { name: "Cumi Goreng Tepung", price: 32000 },
      { name: "Udang Goreng Telur Asin", price: 35000 },
      { name: "Udang Goreng Tepung", price: 32000 },
      { name: "Tom Yum", price: 45000, badge: "FAVORIT" },
      { name: "Brokoli Tumis", price: 20000 },
      { name: "Cah Kangkung", price: 18000 },
      { name: "Chicken Steak", price: 30000 },
      { name: "Chicken Wings Spicy", price: 40000 },
      { name: "Chicken Wings BBQ", price: 40000 },
      { name: "Mix Plate", price: 38000 },
    ],
  },
  {
    name: "Heaven Kitchen",
    slug: "heaven-kitchen",
    defaultImage: "/uploads/makanan-pasta.webp",
    items: [
      { name: "Indomie Heaven", price: 28000 },
      { name: "Indomie Curry Katsu", price: 35000 },
      { name: "Indomie Taichan", price: 35000 },
    ],
  },
  {
    name: "Nasi Sop & Soto",
    slug: "nasi-sop-soto",
    defaultImage: "/uploads/makanan-pasta.webp",
    items: [
      { name: "Sop Daging", price: 40000, badge: "FAVORIT" },
      { name: "Soto Daging Madura", price: 40000 },
      { name: "Soto Ayam Madura", price: 30000 },
    ],
  },
  {
    name: "Nasi Sapi",
    slug: "nasi-sapi",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Sapi Lada Hitam", price: 48000 },
      { name: "Sapi Teriyaki", price: 48000 },
    ],
  },
  {
    name: "Nasi Goreng",
    slug: "nasi-goreng",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Nasi Goreng Heaven", price: 35000, badge: "FAVORIT" },
      { name: "Nasi Goreng Singapore", price: 35000 },
      { name: "Nasi Goreng Cabe Ijo", price: 25000, badge: "FAVORIT" },
      { name: "Nasi Goreng Rendang", price: 35000 },
      { name: "Nasi Goreng Telur Asin", price: 35000 },
      { name: "Nasgor Heaven Ayam Bakar", price: 50000, badge: "FAVORIT" },
    ],
  },
  {
    name: "Nasi Ikan",
    slug: "nasi-ikan",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Ikan Dori Mentai", price: 33000 },
      { name: "Ikan Asam Manis", price: 33000 },
      { name: "Ikan Dori Lada Hitam", price: 35000 },
      { name: "Ikan Bandeng Bakar Jimbaran", price: 45000, badge: "FAVORIT" },
      { name: "Ikan Bandeng Presto", price: 40000 },
    ],
  },
  {
    name: "Nasi Bebek",
    slug: "nasi-bebek",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Bebek Cabe Ijo", price: 40000 },
      { name: "Bebek Bakar", price: 42000, badge: "FAVORIT" },
    ],
  },
  {
    name: "Burger",
    slug: "burger",
    defaultImage: "/uploads/makanan-croissant.webp",
    items: [
      { name: "Single Beef", price: 35000 },
      { name: "Double Beef", price: 50000 },
      { name: "Chicken", price: 30000 },
    ],
  },
  {
    name: "Cemilan Asin",
    slug: "cemilan-asin",
    defaultImage: "/uploads/french-fries.svg",
    items: [
      { name: "Tempe Goreng", price: 22000 },
      { name: "Tahu Goreng", price: 22000 },
      { name: "Tahu Walik", price: 25000 },
      { name: "Lumpia Kulit Tahu", price: 28000 },
      { name: "Pempek Sutra", price: 28000, badge: "FAVORIT" },
      { name: "Tortila Mozarella", price: 35000 },
      { name: "Sate Taichan", price: 28000 },
      { name: "Kentang Goreng", price: 22000 },
      { name: "Sweet Potato", price: 25000, badge: "FAVORIT" },
      { name: "Bakwan Jagung", price: 22000 },
      { name: "Nugget Goreng", price: 23000 },
      { name: "Bakwan Siram Heaven", price: 23000 },
    ],
  },
  {
    name: "Cemilan Manis",
    slug: "cemilan-manis",
    defaultImage: "/uploads/rustic-waffle.svg",
    items: [
      { name: "Buah Potong", price: 20000 },
      { name: "Pisang Vla", price: 25000 },
      { name: "Pisang Vla Eskrim", price: 30000 },
      { name: "Creamy Sago Thailand", price: 28000, badge: "REKOMENDASI" },
      { name: "Roti Bakar Srikaya", price: 28000 },
      { name: "Roti Bakar Coklat Keju", price: 28000 },
      { name: "Roti Bakar Thailand", price: 30000 },
      { name: "Mango Sticky Rice", price: 33000 },
      { name: "Milk Toast Heaven", price: 25000 },
      { name: "Ketan Hitam Special", price: 33000 },
      { name: "Ketan Hitam Durian", price: 30000 },
      { name: "Ketan Hitam Ice Cream", price: 28000 },
      { name: "Churos Coklat", price: 25000 },
      { name: "Bubur Singkong Pandan", price: 18000 },
      { name: "Churos Ice Cream", price: 30000 },
      { name: "Roti Bakar Nutella Keju", price: 35000 },
      { name: "Lupis Heaven", price: 16000 },
    ],
  },
  {
    name: "Heaven Coffee",
    slug: "heaven-coffee",
    defaultImage: "/uploads/kopi-aren.svg",
    items: [
      { name: "Es Kopi Susu Heaven", price: 28000, badge: "FAVORIT" },
      { name: "Es Kopi Susu Creamy", price: 25000 },
      { name: "Es Kopi Susu Aren", price: 25000, badge: "FAVORIT" },
      { name: "Es Kopi Susu Kurma", price: 27000 },
      { name: "Es Kopi Susu Brulle", price: 27000 },
      { name: "Es Kopi Caramel", price: 27000 },
      { name: "Es Kopi Vanila", price: 27000 },
      { name: "Es Kopi Hazelnut", price: 27000, badge: "FAVORIT" },
      { name: "Es Kopi Pandan", price: 28000 },
      { name: "Es Kopi Coklat", price: 28000 },
      { name: "Es Kopi Lotus", price: 32000 },
      { name: "Es Kopi Regal", price: 25000 },
      { name: "Tiramisu Latte", price: 30000, badge: "REKOMENDASI" },
      { name: "Caramel Machiato", price: 32000 },
      { name: "Sanger Arabica", price: 18000 },
      { name: "Sanger Heaven", price: 22000 },
      { name: "Sanger Aren", price: 22000 },
      { name: "Espresso", price: 15000 },
      { name: "Americano", price: 18000 },
      { name: "Americano Madu", price: 22000 },
      { name: "Americano Mix Berry", price: 25000 },
      { name: "Americano Calamansi", price: 25000, badge: "REKOMENDASI" },
      { name: "Avocado Coffee", price: 25000 },
      { name: "Butterscotch", price: 35000 },
    ],
  },
  {
    name: "Float",
    slug: "float",
    defaultImage: "/uploads/caramel-latte.svg",
    items: [
      { name: "Sanger Float", price: 25000 },
      { name: "Matcha Float", price: 28000 },
      { name: "Coklat Float", price: 26000 },
      { name: "Strawberry Float", price: 26000 },
      { name: "Taro Float", price: 28000 },
      { name: "Red Velvet Float", price: 26000 },
    ],
  },
  {
    name: "Non-Coffee",
    slug: "non-coffee",
    defaultImage: "/uploads/minuman-matcha.webp",
    items: [
      { name: "Lotus Biscoff", price: 30000, badge: "FAVORIT" },
      { name: "Coffee Latte", price: 25000, note: "Tersedia varian Hot / Ice." },
      { name: "Korean Strawberry", price: 25000 },
      { name: "Korean Blueberry", price: 25000 },
      { name: "Taro", price: 25000, note: "Tersedia varian Hot / Ice." },
      { name: "Red Velvet", price: 25000, note: "Tersedia varian Hot / Ice." },
      { name: "Matcha", price: 25000, note: "Tersedia varian Hot / Ice." },
      { name: "Strawberry", price: 23000 },
      { name: "Coklat", price: 23000, note: "Tersedia varian Hot / Ice." },
      { name: "Teh Hijau", price: 17000, note: "Varian Hot Rp 17.000 / Ice Rp 18.000." },
      { name: "Teh Hijau Susu", price: 18000, note: "Varian Hot Rp 18.000 / Ice Rp 20.000." },
      { name: "Strawberry Tea", price: 20000 },
      { name: "Leci Tea", price: 20000 },
      { name: "Lemon Tea", price: 20000, note: "Tersedia varian Hot / Ice." },
      { name: "Peach Tea", price: 22000, note: "Tersedia varian Hot / Ice." },
      { name: "Es Longan Jagung", price: 25000 },
      { name: "Es Longan Cincau", price: 22000 },
      { name: "Es Lime Madu", price: 20000 },
      { name: "Es Lemon Tea Madu", price: 23000 },
      { name: "Es Lemon Madu", price: 20000 },
      { name: "Sweet Tea", price: 12000, note: "Varian Hot Rp 12.000 / Ice Rp 14.000." },
      { name: "Es Cendol", price: 22000 },
      { name: "Es Campur", price: 25000 },
    ],
  },
  {
    name: "Heaven Bar",
    slug: "heaven-bar",
    defaultImage: "/uploads/minuman-lychee-tea.webp",
    items: [
      { name: "Sawi Nanas", price: 25000 },
      { name: "Jus Nanas", price: 23000 },
      { name: "Jus Semangka", price: 23000 },
      { name: "Jus Semangka Madu", price: 28000 },
      { name: "Jus Kurma", price: 25000 },
      { name: "Jahe Serai Lemon", price: 22000, note: "Varian Hot Rp 22.000 / Ice Rp 23.000." },
      { name: "Pink Cloud", price: 28000 },
      { name: "Coco Pandan", price: 25000 },
      { name: "Strawberry Squash", price: 25000 },
    ],
  },
];

function buildDescription(catName: string, item: SeedMenuItem): string {
  const parts: string[] = [];
  if (item.badge === "FAVORIT") {
    parts.push("Menu Favorit Heaven Rustic Coffee.");
  } else if (item.badge === "REKOMENDASI") {
    parts.push("Menu Rekomendasi pilihan dapur & barista kami.");
  }
  if (item.note) {
    parts.push(item.note);
  }
  if (parts.length === 0) {
    parts.push(`Sajian ${catName.toLowerCase()} segar khas Heaven Rustic Coffee yang dibuat saat dipesan.`);
  }
  return parts.join(" ");
}

function pickImage(cat: SeedCategory, itemName: string): string {
  const lower = itemName.toLowerCase();
  if (lower.includes("espresso") || lower.includes("americano") || lower.includes("sanger")) {
    return "/uploads/kopi-v60.webp";
  }
  if (lower.includes("latte") || lower.includes("machiato") || lower.includes("butterscotch")) {
    return "/uploads/caramel-latte.svg";
  }
  if (lower.includes("tea") || lower.includes("leci") || lower.includes("lemon") || lower.includes("lime")) {
    return "/uploads/minuman-lychee-tea.webp";
  }
  return cat.defaultImage;
}

async function main() {
  console.log("Memulai seeding data asli Heaven Rustic Coffee...");

  // 1. Default Admin Account (admin / admin123)
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: hashedPassword,
      name: "Admin Heaven Rustic",
    },
  });

  // 2. Cafe Settings
  const existingSetting = await prisma.cafeSetting.findFirst();
  const settingData = {
    cafeName: "Heaven Rustic Coffee",
    tagline: "Eat & Drink Well — Kopi Seduh Perlahan & Kehangatan Ruang Rustic",
    aboutText:
      "Heaven Rustic Coffee menghadirkan perpaduan kopi seduh perlahan, minuman segar, camilan manis & asin, serta hidangan nusantara hangat dalam ruang rustic yang tenang dan nyaman.\n\nIkuti kabar promo dan menu terbaru kami di Instagram @heavenrusticcoffee. Anda dapat memilih menu favorit langsung dari katalog ini lalu mengirim pesanan melalui WhatsApp atau memesan langsung kepada pelayan.",
    address: "Heaven Rustic Coffee · Instagram @heavenrusticcoffee",
    openHours: "Buka Setiap Hari: 07.00 - 23.00 WIB",
    whatsappNumber: "6281234567890",
  };

  if (!existingSetting) {
    await prisma.cafeSetting.create({ data: settingData });
  } else {
    await prisma.cafeSetting.update({
      where: { id: existingSetting.id },
      data: settingData,
    });
  }

  // 3. Reset old dummy menus & categories, then insert all 17 real categories & items
  await prisma.menu.deleteMany();
  await prisma.category.deleteMany();

  let totalMenus = 0;

  const getCategoryGroup = (slug: string): string => {
    if (["cemilan-asin", "cemilan-manis"].includes(slug)) return "Cemilan";
    if (["heaven-coffee", "float", "non-coffee", "heaven-bar"].includes(slug)) return "Minuman";
    return "Makanan";
  };

  for (let idx = 0; idx < CATEGORIES.length; idx++) {
    const cat = CATEGORIES[idx];
    const createdCat = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        group: getCategoryGroup(cat.slug),
        sortOrder: idx + 1,
      },
    });

    await prisma.menu.createMany({
      data: cat.items.map((item) => {
        const img = pickImage(cat, item.name);
        return {
          categoryId: createdCat.id,
          name: item.name,
          price: item.price,
          description: buildDescription(cat.name, item),
          imageUrl: img,
          images: JSON.stringify([img]),
          isAvailable: true,
          isFeatured: item.badge === "FAVORIT" || item.badge === "REKOMENDASI",
        };
      }),
    });

    totalMenus += cat.items.length;
  }

  console.log(`Seeding selesai: ${CATEGORIES.length} kategori & ${totalMenus} menu berhasil dimasukkan!`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
