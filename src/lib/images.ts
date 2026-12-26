export function parseMenuImages(
  imageUrl: string,
  imagesJson?: string | null
): string[] {
  const result: string[] = [];

  if (imagesJson) {
    try {
      const parsed = JSON.parse(imagesJson);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item.trim() && !result.includes(item.trim())) {
            result.push(item.trim());
          }
        }
      }
    } catch {
      /* ignore malformed JSON */
    }
  }

  const primary = (imageUrl || "").trim();
  if (primary && !result.includes(primary)) {
    result.unshift(primary);
  }

  if (result.length === 0) {
    result.push("/uploads/cappuccino.svg");
  }

  return result;
}

export function isAllowedImageUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean || clean.includes("..")) return false;
  if (clean.startsWith("/uploads/") || clean.startsWith("/images/")) return true;
  if (clean.startsWith("https://")) return true;
  return false;
}

export function sanitizeMenuImages(
  rawImages: unknown,
  fallbackUrl: string
): { imageUrl: string; imagesJson: string } {
  const list: string[] = [];

  if (Array.isArray(rawImages)) {
    for (const item of rawImages) {
      if (typeof item === "string") {
        const clean = item.trim();
        if (isAllowedImageUrl(clean) && !list.includes(clean)) {
          list.push(clean);
        }
      }
    }
  }

  const cleanFallback = isAllowedImageUrl(fallbackUrl)
    ? fallbackUrl.trim()
    : "/uploads/cappuccino.svg";

  if (list.length === 0) {
    list.push(cleanFallback);
  }

  return {
    imageUrl: list[0],
    imagesJson: JSON.stringify(list),
  };
}
