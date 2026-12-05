'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import type { AdminSession } from '@/lib/auth/admin-session';
import {
  LayoutDashboard,
  BedDouble,
  UtensilsCrossed,
  PartyPopper,
  Compass,
  Tag,
  Images,
  Film,
  FileText,
  MailQuestion,
  MessageSquareQuote,
  Navigation,
  SearchCode,
  Settings,
  UserCheck,
  CalendarCheck,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Bell,
  ExternalLink,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface AdminShellProps {
  admin: AdminSession;
  unreadEnquiries: number;
  children: React.ReactNode;
}

export function AdminShell({
  admin,
  unreadEnquiries,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Bookings & Invoices', href: '/admin/bookings', icon: CalendarCheck },
    { label: 'Stay Management', href: '/admin/stay', icon: BedDouble },
    { label: 'Dining Management', href: '/admin/dining', icon: UtensilsCrossed },
    { label: 'Celebration Management', href: '/admin/celebration', icon: PartyPopper },
    { label: 'Travel Management', href: '/admin/travel', icon: Compass },
    { label: 'Pricing Management', href: '/admin/pricing', icon: Tag },
    { label: 'Gallery Management', href: '/admin/gallery', icon: Images },
    { label: 'Video Management', href: '/admin/videos', icon: Film },
    { label: 'Website Content', href: '/admin/content', icon: FileText },
    {
      label: 'Enquiries',
      href: '/admin/enquiries',
      icon: MailQuestion,
      badge: unreadEnquiries > 0 ? unreadEnquiries : undefined,
    },
    { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote },
    { label: 'Navigation', href: '/admin/navigation', icon: Navigation },
    { label: 'SEO Management', href: '/admin/seo', icon: SearchCode },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
    { label: 'Admin Profile', href: '/admin/profile', icon: UserCheck },
  ];

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/session', { method: 'DELETE' });
      await signOut(auth).catch(() => {});
      toast.success('Signed out securely');
      router.push('/admin/login');
      router.refresh();
    } catch {
      toast.error('Logout error');
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#131715] text-gray-200 select-none">
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
        <Link href="/admin/dashboard" className="flex items-center gap-3 overflow-hidden">
          <img
            src="/logo.jpeg"
            alt="Bethel Residency"
            className="w-9 h-9 rounded object-cover shrink-0"
          />
          {!collapsed && (
            <div className="truncate">
              <div className="font-serif text-sm text-white tracking-wide">
                Bethel Residency
              </div>
              <div className="text-[10px] uppercase tracking-widest text-emerald-400">
                CMS Admin
              </div>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-[#6A7B62] text-white shadow-sm'
                  : 'text-gray-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate flex-1">{item.label}</span>}
              {!collapsed && item.badge && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-500 text-black">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-300 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-gray-300 hover:text-white z-20"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-xs text-slate-500">Welcome back,</p>
              <h2 className="text-sm font-semibold text-slate-900">{admin.name}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/admin/stay"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#6A7B62] text-white rounded-lg hover:bg-[#586751] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Manage Rooms
            </Link>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>

            <Link
              href="/admin/enquiries"
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              title="Unread Enquiries"
            >
              <Bell className="w-4 h-4" />
              {unreadEnquiries > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-[10px] font-bold bg-amber-500 text-white rounded-full flex items-center justify-center">
                  {unreadEnquiries > 9 ? '9+' : unreadEnquiries}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-800"
              >
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px] uppercase">
                  {admin.name.slice(0, 1)}
                </span>
                <span className="hidden md:inline max-w-[120px] truncate">
                  {admin.email}
                </span>
              </button>

              {profileOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-40"
                  onMouseLeave={() => setProfileOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {admin.name}
                    </p>
                    <p className="text-[11px] text-slate-500 uppercase tracking-wider">
                      {admin.role.replace('_', ' ')}
                    </p>
                  </div>
                  <Link
                    href="/admin/profile"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Admin Profile
                  </Link>
                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Site Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
