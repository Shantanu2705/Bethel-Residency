"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import type { CmsNavigationItem, CmsSiteSettings } from "@/lib/cms/types";

interface NavbarProps {
  navItems: CmsNavigationItem[];
  settings: CmsSiteSettings;
}

export default function Navbar({ navItems, settings }: NavbarProps) {
  const { user, isAdmin } = useAuth();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keep dedicated Admin layout completely separate from public Navbar
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isHeroTop = pathname === "/" && !isScrolled;
  const visibleLinks = navItems.filter((item) => item.enabled);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${
        isScrolled
          ? "bg-white/90 backdrop-blur-md shadow-sm py-3"
          : isHeroTop
            ? "bg-gradient-to-b from-black/55 to-transparent py-5"
            : "bg-brand-cream/90 backdrop-blur-sm py-4"
      }`}
    >
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-brand-charcoal text-brand-cream text-xs py-1.5 px-4 text-center -mt-3 mb-2">
          {settings.announcementLink ? (
            <Link href={settings.announcementLink} className="hover:underline">
              {settings.announcementText}
            </Link>
          ) : (
            <span>{settings.announcementText}</span>
          )}
        </div>
      )}

      <div className="container mx-auto px-6 md:px-12 flex justify-between items-center">
        <Link href="/" className="flex items-center z-50">
          <Image
            src={settings.logoUrl || "/logo.jpeg"}
            alt={settings.siteName || "Bethel Residency"}
            width={140}
            height={140}
            className="h-14 md:h-16 w-auto object-contain rounded-sm shadow-sm"
            priority
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {visibleLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.id}
                href={link.href}
                target={link.isExternal ? "_blank" : undefined}
                rel={link.isExternal ? "noopener noreferrer" : undefined}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  isHeroTop
                    ? active
                      ? "text-white underline underline-offset-8"
                      : "text-white/90 hover:text-white"
                    : active
                      ? "text-brand-green"
                      : "text-brand-charcoal hover:text-brand-green"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* CTA & Mobile Toggle */}
        <div className="flex items-center gap-4 z-50">
          {!user ? (
            <Link
              href="/login"
              className={`hidden md:block text-sm font-medium transition-colors ${
                isHeroTop
                  ? "text-white/90 hover:text-white"
                  : "text-brand-charcoal hover:text-brand-green"
              }`}
            >
              Sign In
            </Link>
          ) : (
            <Link
              href={isAdmin ? "/admin/dashboard" : "/dashboard"}
              className={`hidden md:block text-sm font-medium transition-colors ${
                isHeroTop
                  ? "text-white/90 hover:text-white"
                  : "text-brand-charcoal hover:text-brand-green"
              }`}
            >
              {isAdmin ? "Admin CMS" : "Dashboard"}
            </Link>
          )}

          <Link
            href="/booking"
            className={`hidden md:block px-6 py-2.5 text-sm font-medium uppercase tracking-wider transition-all duration-300 ${
              isHeroTop
                ? "bg-brand-cream text-brand-charcoal hover:bg-white shadow-sm"
                : "bg-brand-charcoal text-brand-cream hover:bg-brand-green"
            }`}
          >
            Book Now
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`lg:hidden p-2 transition-colors ${
              isHeroTop && !isMobileMenuOpen ? "text-white" : "text-brand-charcoal"
            }`}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 h-screen bg-brand-cream flex flex-col pt-28 px-6 lg:hidden overflow-y-auto pb-12"
          >
            <nav className="flex flex-col gap-5 items-center text-center">
              {visibleLinks.map((link) => (
                <Link
                  key={link.id}
                  href={link.href}
                  target={link.isExternal ? "_blank" : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-2xl font-serif text-brand-charcoal hover:text-brand-green transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href={!user ? "/login" : isAdmin ? "/admin/dashboard" : "/dashboard"}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium text-brand-green hover:text-brand-charcoal transition-colors mt-2"
              >
                {!user ? "Sign In" : isAdmin ? "Admin CMS" : "My Dashboard"}
              </Link>
              <Link
                href="/booking"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mt-4 px-8 py-4 bg-brand-charcoal text-brand-cream uppercase tracking-widest text-sm w-full max-w-xs transition-colors hover:bg-brand-green"
              >
                Book Now
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
