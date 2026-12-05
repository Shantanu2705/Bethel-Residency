import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";
import NextTopLoader from "nextjs-toploader";
import {
  getNavigationItems,
  getPublicSiteUrl,
  getPublishedRooms,
  getSiteSettings,
} from "@/lib/cms/server";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = getPublicSiteUrl();

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.defaultSeoTitle || settings.siteName,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.defaultSeoDescription,
    icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: settings.siteName,
      title: settings.defaultSeoTitle || settings.siteName,
      description: settings.defaultSeoDescription,
      images: settings.defaultOgImage ? [{ url: settings.defaultOgImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.defaultSeoTitle || settings.siteName,
      description: settings.defaultSeoDescription,
      images: settings.defaultOgImage ? [settings.defaultOgImage] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [navItems, settings, rooms] = await Promise.all([
    getNavigationItems(),
    getSiteSettings(),
    getPublishedRooms(),
  ]);

  const baseUrl = getPublicSiteUrl();
  const minPrice =
    rooms.length > 0
      ? Math.min(...rooms.map((r) => r.discountedPrice ?? r.price))
      : 2500;
  const maxPrice =
    rooms.length > 0
      ? Math.max(...rooms.map((r) => r.discountedPrice ?? r.price))
      : 8000;

  const hotelJsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: settings.siteName,
    description: settings.defaultSeoDescription,
    url: baseUrl,
    telephone: settings.contactPhone,
    email: settings.contactEmail,
    priceRange: `${settings.currencySymbol}${minPrice} - ${settings.currencySymbol}${maxPrice}`,
    image: settings.defaultOgImage,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.addressLine1} ${settings.addressLine2}`.trim(),
      addressLocality: "Matigara, Siliguri",
      addressRegion: "West Bengal",
      addressCountry: "IN",
    },
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://images.unsplash.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://firebasestorage.googleapis.com"
        />
        <link rel="dns-prefetch" href="https://storage.googleapis.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hotelJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-brand-cream text-brand-charcoal">
        <NextTopLoader color="#1e293b" showSpinner={false} />
        <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
        <AuthProvider>
          <Navbar navItems={navItems} settings={settings} />
          <main className="flex-grow">{children}</main>
          <Footer settings={settings} />
        </AuthProvider>
      </body>
    </html>
  );
}
