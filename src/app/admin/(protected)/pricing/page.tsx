'use client';

import { useEffect, useState } from 'react';
import type {
  CmsCelebration,
  CmsMenuItem,
  CmsPricingRule,
  CmsRoom,
  CmsTravelPackage,
} from '@/lib/cms/types';
import { cmsGetCollection, cmsUpdate } from '@/lib/admin/client';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';

interface PricingRow {
  collection: 'rooms' | 'menuItems' | 'celebrations' | 'travelPackages';
  targetType: CmsPricingRule['targetType'];
  id: string;
  name: string;
  price: number;
  discountedPrice: number | null;
  discountStartDate: string;
  discountEndDate: string;
  weekdayPrice: number | null;
  weekendPrice: number | null;
  seasonalLabel: string;
  seasonalPrice: number | null;
  seasonalStartDate: string;
  seasonalEndDate: string;
  priceUnit: string;
  enabled: boolean;
}

export default function AdminPricingPage() {
  const [rows, setRows] = useState<PricingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    let active = true;
    Promise.all([
      cmsGetCollection<CmsRoom[]>('rooms'),
      cmsGetCollection<CmsMenuItem[]>('menuItems'),
      cmsGetCollection<CmsCelebration[]>('celebrations'),
      cmsGetCollection<CmsTravelPackage[]>('travelPackages'),
      cmsGetCollection<CmsPricingRule[]>('pricing'),
    ])
      .then(([rooms, menu, celebrations, travel, rules]) => {
        if (!active) return;
        const ruleMap = new Map(rules.map((r) => [`${r.targetType}:${r.targetId}`, r]));
        const mapped: PricingRow[] = [
          ...rooms.map((r) => {
            const rule = ruleMap.get(`room:${r.id}`);
            return {
              collection: 'rooms' as const,
              targetType: 'room' as const,
              id: r.id,
              name: r.title,
              price: rule?.basePrice ?? r.price,
              discountedPrice: rule?.discountedPrice ?? r.discountedPrice ?? null,
              discountStartDate: rule?.discountStartDate ?? r.discountStartDate ?? '',
              discountEndDate: rule?.discountEndDate ?? r.discountEndDate ?? '',
              weekdayPrice: rule?.weekdayPrice ?? r.weekdayPrice ?? null,
              weekendPrice: rule?.weekendPrice ?? r.weekendPrice ?? null,
              seasonalLabel: rule?.seasonalLabel ?? '',
              seasonalPrice: rule?.seasonalPrice ?? null,
              seasonalStartDate: rule?.seasonalStartDate ?? '',
              seasonalEndDate: rule?.seasonalEndDate ?? '',
              priceUnit: r.priceUnit,
              enabled: rule?.enabled ?? r.status === 'published',
            };
          }),
          ...menu.map((m) => ({
            collection: 'menuItems' as const,
            targetType: 'menu' as const,
            id: m.id,
            name: `${m.name} (${m.categoryName})`,
            price: m.price,
            discountedPrice: m.discountedPrice ?? null,
            discountStartDate: '',
            discountEndDate: '',
            weekdayPrice: null,
            weekendPrice: null,
            seasonalLabel: '',
            seasonalPrice: null,
            seasonalStartDate: '',
            seasonalEndDate: '',
            priceUnit: m.priceUnit,
            enabled: m.available,
          })),
          ...celebrations.map((c) => ({
            collection: 'celebrations' as const,
            targetType: 'celebration' as const,
            id: c.id,
            name: c.title,
            price: c.price,
            discountedPrice: c.discountedPrice ?? null,
            discountStartDate: '',
            discountEndDate: '',
            weekdayPrice: null,
            weekendPrice: null,
            seasonalLabel: '',
            seasonalPrice: null,
            seasonalStartDate: '',
            seasonalEndDate: '',
            priceUnit: c.pricingType,
            enabled: c.available,
          })),
          ...travel.map((t) => ({
            collection: 'travelPackages' as const,
            targetType: 'travel' as const,
            id: t.id,
            name: `${t.destination} (${t.title})`,
            price: t.price,
            discountedPrice: t.discountedPrice ?? null,
            discountStartDate: '',
            discountEndDate: '',
            weekdayPrice: null,
            weekendPrice: null,
            seasonalLabel: '',
            seasonalPrice: null,
            seasonalStartDate: '',
            seasonalEndDate: '',
            priceUnit: t.pricingType,
            enabled: t.available,
          })),
        ];
        setRows(mapped);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load pricing');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateRow = (idx: number, patch: Partial<PricingRow>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const saveRow = async (row: PricingRow) => {
    setSavingId(`${row.collection}:${row.id}`);
    try {
      const updatePayload: Record<string, unknown> = {
        price: Number(row.price),
        discountedPrice: row.discountedPrice ? Number(row.discountedPrice) : null,
      };
      if (row.collection === 'rooms') {
        updatePayload.priceUnit = row.priceUnit;
        updatePayload.discountStartDate = row.discountStartDate || null;
        updatePayload.discountEndDate = row.discountEndDate || null;
        updatePayload.weekdayPrice = row.weekdayPrice ? Number(row.weekdayPrice) : null;
        updatePayload.weekendPrice = row.weekendPrice ? Number(row.weekendPrice) : null;
      } else if (row.collection === 'menuItems') {
        updatePayload.priceUnit = row.priceUnit;
        updatePayload.available = row.enabled;
      } else {
        updatePayload.pricingType = row.priceUnit;
        updatePayload.available = row.enabled;
      }

      await Promise.all([
        cmsUpdate(row.collection, row.id, updatePayload),
        cmsUpdate('pricing', `${row.targetType}-${row.id}`, {
          targetType: row.targetType,
          targetId: row.id,
          targetName: row.name,
          basePrice: Number(row.price),
          discountedPrice: row.discountedPrice ? Number(row.discountedPrice) : null,
          discountStartDate: row.discountStartDate || null,
          discountEndDate: row.discountEndDate || null,
          weekdayPrice: row.weekdayPrice ? Number(row.weekdayPrice) : null,
          weekendPrice: row.weekendPrice ? Number(row.weekendPrice) : null,
          seasonalLabel: row.seasonalLabel || '',
          seasonalPrice: row.seasonalPrice ? Number(row.seasonalPrice) : null,
          seasonalStartDate: row.seasonalStartDate || null,
          seasonalEndDate: row.seasonalEndDate || null,
          priceUnit: row.priceUnit,
          currency: 'INR',
          enabled: row.enabled,
        }),
      ]);

      toast.success(`Updated pricing for ${row.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update price');
    } finally {
      setSavingId(null);
    }
  };

  const filtered = rows.filter(
    (r) => filterType === 'all' || r.targetType === filterType
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Universal Pricing Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Modify base, discounted, weekday/weekend, and seasonal prices from one
            place. Public pages &amp; ICICI checkout update immediately.
          </p>
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-sm"
        >
          <option value="all">All Offerings</option>
          <option value="room">Rooms</option>
          <option value="menu">Dining Menu</option>
          <option value="celebration">Celebrations</option>
          <option value="travel">Travel Packages</option>
        </select>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading pricing matrix...
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((row) => {
            const actualIndex = rows.findIndex(
              (r) => r.collection === row.collection && r.id === row.id
            );
            const key = `${row.collection}:${row.id}`;
            return (
              <div
                key={key}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 mr-2">
                      {row.targetType}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {row.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={row.enabled}
                        onChange={(e) =>
                          updateRow(actualIndex, { enabled: e.target.checked })
                        }
                      />
                      Active
                    </label>
                    <button
                      type="button"
                      onClick={() => saveRow(row)}
                      disabled={savingId === key}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium bg-[#1A1A1A] text-white rounded-lg hover:bg-[#6A7B62] disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingId === key ? 'Saving...' : 'Save Price'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1">Base Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={row.price}
                      onChange={(e) =>
                        updateRow(actualIndex, { price: Number(e.target.value) })
                      }
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">
                      Discounted (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={row.discountedPrice ?? ''}
                      onChange={(e) =>
                        updateRow(actualIndex, {
                          discountedPrice: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      placeholder="None"
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Unit</label>
                    <input
                      type="text"
                      value={row.priceUnit}
                      onChange={(e) =>
                        updateRow(actualIndex, { priceUnit: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border rounded-lg text-sm"
                    />
                  </div>

                  {row.collection === 'rooms' && (
                    <>
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Weekday (₹)
                        </label>
                        <input
                          type="number"
                          value={row.weekdayPrice ?? ''}
                          onChange={(e) =>
                            updateRow(actualIndex, {
                              weekdayPrice: e.target.value
                                ? Number(e.target.value)
                                : null,
                            })
                          }
                          placeholder="Auto"
                          className="w-full px-2.5 py-1.5 border rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Weekend (₹)
                        </label>
                        <input
                          type="number"
                          value={row.weekendPrice ?? ''}
                          onChange={(e) =>
                            updateRow(actualIndex, {
                              weekendPrice: e.target.value
                                ? Number(e.target.value)
                                : null,
                            })
                          }
                          placeholder="Auto"
                          className="w-full px-2.5 py-1.5 border rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Seasonal (₹)
                        </label>
                        <input
                          type="number"
                          value={row.seasonalPrice ?? ''}
                          onChange={(e) =>
                            updateRow(actualIndex, {
                              seasonalPrice: e.target.value
                                ? Number(e.target.value)
                                : null,
                            })
                          }
                          placeholder="Optional"
                          className="w-full px-2.5 py-1.5 border rounded-lg text-sm"
                        />
                      </div>
                    </>
                  )}
                </div>

                {row.collection === 'rooms' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                    <div>
                      <label className="block text-slate-500 mb-1">
                        Discount Start
                      </label>
                      <input
                        type="date"
                        value={row.discountStartDate}
                        onChange={(e) =>
                          updateRow(actualIndex, {
                            discountStartDate: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">
                        Discount End
                      </label>
                      <input
                        type="date"
                        value={row.discountEndDate}
                        onChange={(e) =>
                          updateRow(actualIndex, {
                            discountEndDate: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">
                        Seasonal Start
                      </label>
                      <input
                        type="date"
                        value={row.seasonalStartDate}
                        onChange={(e) =>
                          updateRow(actualIndex, {
                            seasonalStartDate: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">
                        Seasonal End
                      </label>
                      <input
                        type="date"
                        value={row.seasonalEndDate}
                        onChange={(e) =>
                          updateRow(actualIndex, {
                            seasonalEndDate: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 border rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
