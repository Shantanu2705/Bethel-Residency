import Link from 'next/link';
import { getAdminDashboardStats } from '@/lib/cms/server';
import { SeedDefaultsButton } from '@/components/admin/SeedDefaultsButton';
import {
  BedDouble,
  UtensilsCrossed,
  PartyPopper,
  Compass,
  MailQuestion,
  CalendarCheck,
  ArrowRight,
  Images,
  Tag,
  FileText,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardOverviewPage() {
  const stats = await getAdminDashboardStats();

  const cards = [
    {
      label: 'Total Rooms',
      value: stats.totalRooms,
      sub: `${stats.publishedRooms} published · ${stats.unpublishedRooms} draft/other`,
      icon: BedDouble,
      href: '/admin/stay',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Dining & Menu Items',
      value: stats.totalDining,
      sub: `${stats.publishedMenuItems} published menu items`,
      icon: UtensilsCrossed,
      href: '/admin/dining',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Celebration Packages',
      value: stats.totalCelebrations,
      sub: 'Event & banquet offerings',
      icon: PartyPopper,
      href: '/admin/celebration',
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Travel Packages',
      value: stats.totalTravelPackages,
      sub: 'Tours & sightseeing',
      icon: Compass,
      href: '/admin/travel',
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Enquiries',
      value: stats.totalEnquiries,
      sub: `${stats.unreadEnquiries} unread (New)`,
      icon: MailQuestion,
      href: '/admin/enquiries',
      color: 'bg-rose-50 text-rose-700',
    },
    {
      label: 'Bookings',
      value: stats.totalBookings,
      sub: `${stats.confirmedBookings} confirmed`,
      icon: CalendarCheck,
      href: '/admin/bookings',
      color: 'bg-indigo-50 text-indigo-700',
    },
  ];

  const shortcuts = [
    { label: 'Add / Edit Rooms', href: '/admin/stay', icon: BedDouble },
    { label: 'Update All Pricing', href: '/admin/pricing', icon: Tag },
    { label: 'Upload Gallery Media', href: '/admin/gallery', icon: Images },
    { label: 'Edit Website Content', href: '/admin/content', icon: FileText },
    { label: 'Review Enquiries', href: '/admin/enquiries', icon: MailQuestion },
    { label: 'Manage Bookings', href: '/admin/bookings', icon: CalendarCheck },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Live Firebase metrics and quick content controls for Bethel Residency.
          </p>
        </div>
        <SeedDefaultsButton />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">{card.sub}</p>
                </div>
                <div className={`p-3 rounded-xl ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs font-medium text-slate-600 group-hover:text-emerald-700">
                Manage <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Shortcuts */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Quick Content Shortcuts
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {shortcuts.map((sc) => {
            const Icon = sc.icon;
            return (
              <Link
                key={sc.href}
                href={sc.href}
                className="flex flex-col items-center justify-center text-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/40 transition-colors"
              >
                <Icon className="w-5 h-5 text-emerald-700" />
                <span className="text-xs font-medium text-slate-700">
                  {sc.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Enquiries & Rooms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Enquiries
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {stats.recentEnquiries.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No enquiries submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentEnquiries.map((enq) => (
                <div key={enq.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {enq.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {enq.category.toUpperCase()} · {enq.email}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-full capitalize shrink-0 ${
                      enq.status === 'new'
                        ? 'bg-amber-100 text-amber-800'
                        : enq.status === 'converted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {enq.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Room Inventory
            </h2>
            <Link
              href="/admin/stay"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Manage rooms
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.recentRooms.map((room) => (
              <div key={room.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={room.featuredImage || room.images?.[0]}
                    alt={room.title}
                    className="w-12 h-9 rounded-lg object-cover shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {room.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      ₹{Number(room.price).toLocaleString('en-IN')} / {room.priceUnit}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-full capitalize shrink-0 ${
                    room.status === 'published'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {room.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
