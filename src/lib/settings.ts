import { prisma } from "./prisma";

const DEFAULT_CAFE_SETTING = {
  id: 1,
  cafeName: "Heaven Rustic Coffee",
  tagline: "Eat & Drink Well — Kopi Seduh Perlahan & Kehangatan Ruang Rustic",
  aboutText:
    "Heaven Rustic Coffee menghadirkan perpaduan kopi seduh perlahan, minuman segar, dan hidangan dapur hangat dalam suasana rustic yang nyaman.",
  address: "Heaven Rustic Coffee · Instagram @heavenrusticcoffee",
  openHours: "Buka Setiap Hari: 07.00 - 23.00 WIB",
  whatsappNumber: "6281234567890",
  logoUrl: "",
  heroImageUrl: "/uploads/hero-cafe.webp",
  instagramHandle: "@heavenrusticcoffee",
};

export async function getCafeSetting() {
  try {
    const setting = await prisma.cafeSetting.findFirst();
    return setting ?? DEFAULT_CAFE_SETTING;
  } catch {
    return DEFAULT_CAFE_SETTING;
  }
}
