'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Phone, MapPin } from "lucide-react";
import Image from "next/image";
import type { CmsSiteSettings } from "@/lib/cms/types";

export default function Footer({ settings }: { settings: CmsSiteSettings }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#1A1A1A] text-brand-offwhite pt-20 pb-10">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Column 1: Branding */}
          <div className="space-y-6">
            <Link href="/" className="inline-block">
              <Image
                src={settings.logoUrl || "/logo.jpeg"}
                alt={settings.siteName}
                width={160}
                height={160}
                className="h-20 md:h-24 w-auto object-contain rounded-sm"
              />
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              Experience comfort, warmth, and peaceful hospitality at{" "}
              {settings.siteName}. {settings.tagline}.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-serif text-lg mb-6 text-brand-cream">Quick Links</h4>
            <ul className="space-y-4">
              {[
                { label: "Home", href: "/" },
                { label: "About", href: "/about" },
                { label: "Stay", href: "/stay" },
                { label: "Dining", href: "/dining" },
                { label: "Celebrate", href: "/celebrate" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-brand-green transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Explore */}
          <div>
            <h4 className="font-serif text-lg mb-6 text-brand-cream">Explore</h4>
            <ul className="space-y-4">
              {[
                { label: "Wellness", href: "/wellness" },
                { label: "Travel Guide", href: "/travel-guide" },
                { label: "Gallery", href: "/gallery" },
                { label: "Contact", href: "/contact" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-brand-green transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h4 className="font-serif text-lg mb-6 text-brand-cream">Contact Us</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
                <span>
                  {settings.addressLine1}
                  <br />
                  {settings.addressLine2}
                  <br />
                  {settings.addressLine3}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-brand-green shrink-0" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="hover:text-brand-cream transition-colors"
                >
                  {settings.contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-brand-green shrink-0" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-brand-cream transition-colors"
                >
                  {settings.contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-gray-500">
          <div className="flex flex-col md:flex-row gap-2 md:gap-6 items-center text-center md:text-left">
            <span>Trade Reg. No: {settings.tradeRegNo}</span>
            <span className="hidden md:inline">•</span>
            <span>MSME: {settings.msmeNo}</span>
            <span className="hidden md:inline">•</span>
            <span>GST: {settings.gstNo}</span>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-center text-center">
            <span>{settings.copyrightText}</span>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-brand-cream transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-brand-cream transition-colors">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
