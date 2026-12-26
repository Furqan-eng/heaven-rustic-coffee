-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CafeSetting" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cafeName" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "aboutText" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "openHours" TEXT NOT NULL,
    "whatsappNumber" TEXT NOT NULL,
    "logoUrl" TEXT NOT NULL DEFAULT '',
    "heroImageUrl" TEXT NOT NULL DEFAULT '/uploads/hero-cafe.webp',
    "instagramHandle" TEXT NOT NULL DEFAULT '@heavenrusticcoffee'
);
INSERT INTO "new_CafeSetting" ("aboutText", "address", "cafeName", "id", "openHours", "tagline", "whatsappNumber") SELECT "aboutText", "address", "cafeName", "id", "openHours", "tagline", "whatsappNumber" FROM "CafeSetting";
DROP TABLE "CafeSetting";
ALTER TABLE "new_CafeSetting" RENAME TO "CafeSetting";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
