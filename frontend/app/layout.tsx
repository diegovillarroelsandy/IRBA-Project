import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Navbar from "@/components/store/NavBar";
import { CartProvider } from "@/components/store/CartProvider";
import CartDrawer from "@/components/store/CartDrawer";
import Footer from "@/components/store/Footer";
import WhatsAppButton from "@/components/store/WhatsAppButton";
import AnnouncementPopup from "@/components/store/AnnouncementPopup";
import { storeGet } from "@/lib/store-api";
import { SITE_URL } from "@/lib/format";
import type { StoreSettings } from "@/types/settings";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IRBA · Muebles metálicos",
    template: "%s · IRBA",
  },
  description:
    "Fabricantes de muebles metálicos para oficinas, empresas, hospitales y hogares. Acero resistente, configurable y directo de fábrica.",
  openGraph: {
    type: "website",
    locale: "es_BO",
    siteName: "IRBA Muebles metálicos",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await storeGet<StoreSettings | null>("/settings", null);

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={inter.variable}>
        <CartProvider>
          <Navbar />
          {children}
          <Footer />
          <CartDrawer />
          <WhatsAppButton
            number={settings?.whatsappNumber ?? null}
            message={settings?.whatsappMessage ?? null}
          />
          <AnnouncementPopup settings={settings} />

          <Toaster position="top-right" richColors closeButton />
        </CartProvider>
      </body>
    </html>
  );
}
