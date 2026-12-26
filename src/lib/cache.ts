import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";

export const CACHE_TAGS = {
  settings: "cafe-settings",
  categories: "categories",
  menus: "menus",
} as const;

export const getCachedCategoriesWithCount = unstable_cache(
  async () => {
    return prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { _count: { select: { menus: true } } },
    });
  },
  ["categories-with-count"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.categories, CACHE_TAGS.menus],
  }
);

export const getCachedCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  },
  ["categories-list"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.categories],
  }
);

export const getCachedFeaturedMenus = unstable_cache(
  async () => {
    return prisma.menu.findMany({
      where: { isFeatured: true },
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { id: "asc" }],
      take: 8,
    });
  },
  ["featured-menus"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.menus, CACHE_TAGS.categories],
  }
);

export const getCachedAllMenus = unstable_cache(
  async () => {
    return prisma.menu.findMany({
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { isFeatured: "desc" }, { id: "asc" }],
    });
  },
  ["all-menus"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.menus, CACHE_TAGS.categories],
  }
);

export const getCachedMenuById = unstable_cache(
  async (menuId: number) => {
    return prisma.menu.findUnique({
      where: { id: menuId },
      include: { category: true },
    });
  },
  ["menu-by-id"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.menus, CACHE_TAGS.categories],
  }
);

export const getCachedRelatedMenus = unstable_cache(
  async (categoryId: number, excludeId: number) => {
    return prisma.menu.findMany({
      where: { categoryId, id: { not: excludeId } },
      take: 3,
      orderBy: { isFeatured: "desc" },
    });
  },
  ["related-menus"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.menus],
  }
);
