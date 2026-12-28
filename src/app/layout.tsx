import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import NavigationProgress from "@/components/NavigationProgress";
import { getCafeSetting } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Heaven Rustic Coffee — Katalog Menu Digital",
  description:
    "Eat & Drink Well — Katalog menu digital interaktif Heaven Rustic Coffee. Kopi seduh perlahan, minuman segar, camilan, dan hidangan hangat.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("hrc_theme_v1");document.documentElement.setAttribute("data-theme",t==="light"?"light":"dark");}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const setting = await getCafeSetting();
  const faviconHref = setting.faviconUrl || setting.logoUrl || "/images/logo-cream.png";

  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#2E331D" />
        <link rel="icon" href={faviconHref} />
        <link rel="apple-touch-icon" href={faviconHref} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col">
        <ThemeProvider>
          <CartProvider>
            <Suspense fallback={null}>
              <NavigationProgress />
            </Suspense>
            {children}
            <CartDrawer
              cafeName={setting.cafeName}
              whatsappNumber={setting.whatsappNumber}
              bankName={setting.bankName}
              bankAccountNumber={setting.bankAccountNumber}
              bankAccountHolder={setting.bankAccountHolder}
              whatsappMessageTemplate={setting.whatsappMessageTemplate}
            />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
