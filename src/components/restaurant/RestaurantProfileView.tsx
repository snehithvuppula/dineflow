/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import {
  Star,
  MapPin,
  Clock,
  Heart,
  Share2,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  ChevronLeft,
  Sparkles,
  Flame,
  Info,
  Box,
  Layers,
  Lock,
  Unlock,
  Cpu,
  Eye,
  Users
} from 'lucide-react';
import { IMAGES } from '../../data/assets.ts';
import { resolveRestaurantThemeConfig, FLAGSHIP_VENUE_IDS } from '../../data/venueThemes.ts';
import { Restaurant3DTableView } from './Restaurant3DTableView.tsx';
import { DiningTable } from '../../types/index.ts';

export const RestaurantProfileView: React.FC = () => {
  const {
    restaurants,
    selectedRestaurantId,
    openRestaurantDetail,
    getRestaurant,
    setCurrentView,
    toggleFavoriteRestaurant,
    isRestaurantFavorite,
    createReservation,
    joinWaitlist,
    queueTokens,
    acquirePreviewMutexLock,
    releasePreviewMutexLock,
    toggleSimulatedPreviewLock,
    showToast
  } = useDineFlow();

  const restaurant = selectedRestaurantId ? getRestaurant(selectedRestaurantId) : null;
  const theme = useMemo(() => (restaurant ? resolveRestaurantThemeConfig(restaurant) : null), [restaurant]);
  const flagshipVenues = useMemo(
    () =>
      FLAGSHIP_VENUE_IDS.map(id => restaurants.find(r => r.id === id)).filter(
        (r): r is NonNullable<typeof r> => Boolean(r)
      ),
    [restaurants]
  );

  // Reset local selection when switching venues seamlessly
  useEffect(() => {
    setSelectedTableId(null);
    setSelectedTableNumber(null);
    setLastCreatedBookingCode(null);
    setLastBookedTableNum(null);
    setActiveCategory('All');
  }, [selectedRestaurantId]);

  // Reservation Form State
  const [resDate, setResDate] = useState('2026-11-12');
  const [resTime, setResTime] = useState('07:00 PM');
  const [resGuests, setResGuests] = useState(2);
  const [resSeating, setResSeating] = useState<'Indoor A/C' | 'Outdoor Patio' | 'Rooftop Terrace' | 'Private Dining'>('Indoor A/C');
  const [resName, setResName] = useState('Snehith Vuppula');
  const [resPhone, setResPhone] = useState('+91 98490 12345');
  const [resNotes, setResNotes] = useState('');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [selectedTableNumber, setSelectedTableNumber] = useState<string | null>(null);
  const [activeFloorViewMode, setActiveFloorViewMode] = useState<'3d' | 'grid'>('3d');
  const [lastCreatedBookingCode, setLastCreatedBookingCode] = useState<string | null>(null);
  const [lastBookedTableNum, setLastBookedTableNum] = useState<string | null>(null);

  // Waitlist Form State
  const [waitName, setWaitName] = useState('Snehith Vuppula');
  const [waitPhone] = useState('+91 98490 12345');
  const [waitGuests, setWaitGuests] = useState(2);
  const [waitTokenNum, setWaitTokenNum] = useState<string | null>(null);

  // Active Menu Category Filter
  const [activeCategory, setActiveCategory] = useState<string>('All');

  // Auto-clear local selection if selected table gets locked externally or reserved
  useEffect(() => {
    if (!restaurant || !selectedTableId) return;
    const tbl = restaurant.tables.find(t => t.id === selectedTableId);
    if (!tbl || (tbl.lockedByUserId && tbl.lockedByUserId !== 'You_Guest')) {
      setSelectedTableId(null);
      setSelectedTableNumber(null);
    }
  }, [restaurant, selectedTableId]);

  // Live Counting Semaphore & Mutex Metrics for this specific restaurant
  const concurrencyMetrics = useMemo(() => {
    if (!restaurant) {
      return {
        totalTables: 0,
        availableTables: 0,
        totalSeats: 0,
        availableSeats: 0,
        lockedTables: [] as DiningTable[],
        buckets: [] as Array<{ cap: number; total: number; available: number }>
      };
    }

    const totalTables = restaurant.tables.length;
    const freeTables = restaurant.tables.filter(
      t => t.status === 'Available' && (!t.lockedByUserId || t.lockedByUserId === 'You_Guest')
    );
    const totalSeats = restaurant.tables.reduce((acc, t) => acc + t.capacity, 0);
    const availableSeats = freeTables.reduce((acc, t) => acc + t.capacity, 0);
    const lockedTables = restaurant.tables.filter(t => Boolean(t.lockedByUserId));

    const bucketMap: Record<number, { total: number; available: number }> = {
      2: { total: 0, available: 0 },
      4: { total: 0, available: 0 },
      6: { total: 0, available: 0 }
    };

    restaurant.tables.forEach(t => {
      const cap = t.capacity <= 2 ? 2 : t.capacity <= 4 ? 4 : 6;
      bucketMap[cap].total++;
      if (t.status === 'Available' && (!t.lockedByUserId || t.lockedByUserId === 'You_Guest')) {
        bucketMap[cap].available++;
      }
    });

    const buckets = [2, 4, 6].map(cap => ({
      cap,
      total: bucketMap[cap].total,
      available: bucketMap[cap].available
    }));

    return {
      totalTables,
      availableTables: freeTables.length,
      totalSeats,
      availableSeats,
      lockedTables,
      buckets
    };
  }, [restaurant]);

  const activeWaitingQueueCount = useMemo(() => {
    if (!restaurant) return 0;
    const liveWaiting = queueTokens.filter(
      q => q.restaurantId === restaurant.id && (q.status === 'Waiting' || q.status === 'Called')
    ).length;
    return Math.max(liveWaiting, restaurant.waitingPartyCount || 0);
  }, [queueTokens, restaurant]);

  if (!restaurant || !theme) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white">Restaurant Not Found</h2>
        <button
          onClick={() => setCurrentView('explore')}
          className="mt-4 px-4 py-2 text-xs font-semibold text-neutral-950 bg-[#C7A879] rounded-lg hover:bg-[#DFCAA7]"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const isFav = isRestaurantFavorite(restaurant.id);
  const categories = ['All', ...Array.from(new Set(restaurant.menu.map(m => m.category)))];
  const filteredMenu = activeCategory === 'All'
    ? restaurant.menu
    : restaurant.menu.filter(m => m.category === activeCategory);

  const selectedTableObj = selectedTableId
    ? restaurant.tables.find(t => t.id === selectedTableId) || null
    : null;

  const handleSelectTable = async (table: DiningTable) => {
    const lockRes = await acquirePreviewMutexLock(restaurant.id, table.id, 'You_Guest');
    if (!lockRes.acquired) {
      showToast(lockRes.message, 'warning');
      return;
    }

    setSelectedTableId(table.id);
    setSelectedTableNumber(table.tableNumber);
    if (table.section) {
      setResSeating(table.section);
    }
    if (table.capacity) {
      setResGuests(Math.min(resGuests, table.capacity));
    }
    showToast(`Mutex Acquired: Previewing Table ${table.tableNumber} (${table.experienceTag || table.section})`, 'info');
  };

  const handleDeselectTable = async () => {
    if (selectedTableId) {
      await releasePreviewMutexLock(restaurant.id, selectedTableId, 'You_Guest');
    }
    setSelectedTableId(null);
    setSelectedTableNumber(null);
  };

  const handleBookTable = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createReservation({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      customerName: resName,
      customerPhone: resPhone,
      customerEmail: 'vuppulasnehith@gmail.com',
      date: resDate,
      timeSlot: resTime,
      guestCount: resGuests,
      seatingPreference: resSeating,
      tableId: selectedTableId || undefined,
      tableNumber: selectedTableNumber || undefined,
      specialRequests: resNotes
    });
    setLastCreatedBookingCode(created.bookingCode);
    setLastBookedTableNum(created.tableNumber || selectedTableNumber);
  };

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    const token = joinWaitlist({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      customerName: waitName,
      customerPhone: waitPhone,
      guestCount: waitGuests,
      estimatedWaitMinutes: restaurant.currentWaitTimeMinutes || 15
    });
    setWaitTokenNum(token.tokenNumber);
  };

  const copyShareLink = () => {
    showToast(`Copied share link for ${restaurant.name}!`, 'info');
  };

  // Pick a target table for demonstrating real-time Mutex contention (prefer W-03 or first window table)
  const demoMutexTargetTable =
    restaurant.tables.find(t => t.lockedByUserId === 'User_99') ||
    restaurant.tables.find(t => t.has3DView && t.id !== selectedTableId) ||
    restaurant.tables[0];

  return (
    <div className="w-full pb-20">
      {/* Top back navigation breadcrumb */}
      <div className="border-b border-neutral-800/80 bg-[#141816] py-3">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <button
            onClick={() => setCurrentView('explore')}
            className="flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Restaurants</span>
          </button>

          <div className="hidden md:flex items-center gap-2 text-xs text-neutral-400">
            <span className="font-semibold text-[#EEE6D9]">{restaurant.name}</span>
            <span aria-hidden="true">·</span>
            <span>{restaurant.area}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#C7A879]">
              {concurrencyMetrics.availableTables} / {concurrencyMetrics.totalTables} Tables Available
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyShareLink}
              className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white text-xs flex items-center gap-1.5"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
            <button
              onClick={() => toggleFavoriteRestaurant(restaurant.id)}
              className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                isFav
                  ? 'bg-red-500/10 border-red-500/30 text-red-400'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{isFav ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Seamless Multi-Venue Architectural Switcher Bar */}
      <div className="border-b border-neutral-800/80 bg-[#121614] py-2.5">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-medium text-neutral-400 whitespace-nowrap shrink-0 mr-1">
              3D Signature Venues:
            </span>
            {flagshipVenues.map(fv => {
              const fvTheme = resolveRestaurantThemeConfig(fv);
              const isCurrent = fv.id === restaurant.id;
              return (
                <button
                  key={fv.id}
                  type="button"
                  onClick={() => openRestaurantDetail(fv.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors flex items-center gap-2 ${
                    isCurrent
                      ? 'bg-[#1D221F] text-white font-semibold'
                      : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                  }`}
                  style={isCurrent ? { borderColor: fvTheme.accentHex } : undefined}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: fvTheme.accentHex }}
                  />
                  <span>{fv.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="venue-switcher-select" className="text-[11px] text-neutral-400 whitespace-nowrap">
              Switch Any Venue:
            </label>
            <select
              id="venue-switcher-select"
              value={restaurant.id}
              onChange={e => openRestaurantDetail(e.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs text-white focus:border-[#C7A879] focus:outline-none max-w-[240px]"
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Dominant 3D Floor Plan & Seat-View Left (8 cols), Venue & Concurrency Sidebar Right (4 cols) */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN (8 cols): Interactive 3D Floor Plan + Menu + Venue Specs */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* 3D Interactive Floor Plan Section */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-medium tracking-wide mb-1" style={{ color: theme.accentHex }}>
                    {theme.architectureLabel} · {theme.focalViewType}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif-display">
                    {restaurant.name} — 3D Floor & Seat View
                  </h1>
                  <p className="text-xs text-neutral-400 mt-1">
                    {theme.interiorMaterialsSummary} · Click any pin marked <strong className="text-emerald-400">Preview Seat View</strong> to enter chair-level 360° perspective.
                  </p>
                </div>

                {/* View Mode Switcher: 3D Floor Plan vs Structured Table Grid */}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-neutral-950 border border-neutral-800 text-xs self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveFloorViewMode('3d')}
                    className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      activeFloorViewMode === '3d'
                        ? 'bg-[#C7A879] text-[#141816] font-bold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>3D Floor & Seat View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFloorViewMode('grid')}
                    className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      activeFloorViewMode === 'grid'
                        ? 'bg-[#C7A879] text-[#141816] font-bold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Table Registry</span>
                  </button>
                </div>
              </div>

              {activeFloorViewMode === '3d' ? (
                <Restaurant3DTableView
                  restaurant={restaurant}
                  selectedTableId={selectedTableId}
                  onSelectTable={handleSelectTable}
                  waitingQueueCount={activeWaitingQueueCount}
                  selectedSection={resSeating}
                  guestCount={resGuests}
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#141816] border border-neutral-800">
                  {restaurant.tables.map(tbl => {
                    const isSel = tbl.id === selectedTableId;
                    const isLockedByOther = Boolean(tbl.lockedByUserId && tbl.lockedByUserId !== 'You_Guest');
                    const isAvail = tbl.status === 'Available' && !isLockedByOther;
                    return (
                      <button
                        key={tbl.id}
                        type="button"
                        disabled={!isAvail}
                        onClick={() => handleSelectTable(tbl)}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          isSel
                            ? 'bg-[#C7A879]/20 border-[#C7A879] text-white'
                            : isLockedByOther
                            ? 'bg-rose-950/20 border-rose-500/40 text-rose-200 cursor-not-allowed'
                            : isAvail
                            ? 'bg-neutral-900/80 border-neutral-800 hover:border-[#C7A879]/60 text-neutral-200'
                            : 'bg-neutral-950/60 border-neutral-900 text-neutral-500 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className="font-mono tabular-nums">{tbl.tableNumber}</span>
                          <span className="font-mono tabular-nums text-[11px] text-neutral-400">{tbl.capacity} Seats</span>
                        </div>
                        <div className="text-[11px] text-neutral-400 truncate">
                          {tbl.experienceTag || tbl.section}
                        </div>
                        <div className="mt-2 pt-2 border-t border-neutral-800/80 text-[10px] font-medium flex items-center gap-1">
                          {isLockedByOther ? (
                            <>
                              <Lock className="h-3 w-3 text-rose-400" />
                              <span className="text-rose-300">LOCKED · {tbl.lockedByUserId}</span>
                            </>
                          ) : isSel ? (
                            <span className="text-[#C7A879] font-semibold">Mutex Held (You)</span>
                          ) : tbl.has3DView && isAvail ? (
                            <>
                              <Eye className="h-3 w-3 text-[#C7A879]" />
                              <span className="text-[#C7A879]">3D View Ready</span>
                            </>
                          ) : (
                            <span className={isAvail ? 'text-emerald-400' : 'text-neutral-500'}>{tbl.status}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Floor Legend & Selected Table Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-neutral-800 bg-[#141816] text-xs">
                <div className="flex flex-wrap items-center gap-4 text-neutral-300">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400 inline-block" />
                    <span>Available Permit</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-amber-400 inline-block" />
                    <span>Locked for Preview (Mutex)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-rose-500 inline-block" />
                    <span>Occupied / Reserved</span>
                  </span>
                </div>

                {selectedTableObj && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-[#EEE6D9]">
                      Selected: <strong className="text-[#C7A879] font-mono">{selectedTableObj.tableNumber}</strong>
                      {' · '}
                      {selectedTableObj.experienceTag || selectedTableObj.section}
                    </span>
                    <button
                      type="button"
                      onClick={handleDeselectTable}
                      className="text-[11px] text-neutral-400 hover:text-white underline"
                    >
                      Release Lock
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/50 text-xs">
              <div>
                <span className="text-[11px] text-neutral-500 block">Guest Rating</span>
                <div className="flex items-center gap-1 text-sm font-bold text-white mt-0.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-mono tabular-nums">{restaurant.rating || '4.5'}</span>
                  <span className="text-neutral-500 text-xs font-normal">({restaurant.reviewCount})</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-neutral-500 block">Average Cost</span>
                <div className="text-sm font-bold text-white font-mono tabular-nums mt-0.5">
                  ₹{restaurant.avgCostPerPerson}
                  <span className="text-[11px] text-neutral-400 font-normal"> / person</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-neutral-500 block">Walk-in Wait</span>
                <div className="text-sm font-bold text-[#C7A879] font-mono tabular-nums mt-0.5 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{restaurant.currentWaitTimeMinutes} mins</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-neutral-500 block">Verification</span>
                <div className="flex items-center gap-1 text-xs font-medium text-emerald-300 mt-0.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{restaurant.verificationStatus}</span>
                </div>
              </div>
            </div>

            {/* Menu Section */}
            <div className="space-y-4 pt-4 border-t border-neutral-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight font-serif-display">
                    Curated Menu
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Chef preparations with estimated kitchen station timing
                  </p>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                        activeCategory === cat
                          ? 'bg-[#C7A879] text-[#141816] font-bold'
                          : 'bg-neutral-900 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredMenu.map(dish => (
                  <div
                    key={dish.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-neutral-800/80 bg-neutral-900/50 p-4 transition-colors hover:border-neutral-700"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`inline-block h-2 w-2 rounded-full ${dish.isVeg ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <h3 className="text-sm font-semibold text-white tracking-tight">
                          {dish.name}
                        </h3>
                        {dish.isSignature && (
                          <span className="text-[11px] text-[#C7A879] font-medium flex items-center gap-1">
                            <Flame className="h-3 w-3" />
                            <span>Signature</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-neutral-400 leading-relaxed max-w-xl">
                        {dish.description}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-neutral-500 pt-1">
                        <span className="font-mono tabular-nums">~{dish.prepTimeMinutes} mins prep</span>
                        {dish.moodTags && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{dish.moodTags.join(' · ')}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-bold text-white font-mono tabular-nums">
                        ₹{dish.price}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Atmosphere & Diner Experiences */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-neutral-800">
              <div className="space-y-3 text-xs">
                <h3 className="text-sm font-semibold text-white">Venue Atmosphere & Amenities</h3>
                <p className="text-neutral-400 leading-relaxed">
                  Ambiences: <span className="text-neutral-200">{restaurant.ambiences.join(' · ')}</span>
                </p>
                <p className="text-neutral-400 leading-relaxed">
                  Facilities: <span className="text-neutral-200">{restaurant.facilities.join(' · ')}</span>
                </p>
                <p className="text-neutral-400 leading-relaxed">
                  Ideal For: <span className="text-neutral-200">{restaurant.occasions.join(' · ')}</span>
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Recent Guest Reviews ({restaurant.reviews.length})
                </h3>
                {restaurant.reviews.map(rev => (
                  <div key={rev.id} className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{rev.authorName}</span>
                      <span className="flex items-center gap-1 text-amber-400 font-mono tabular-nums">
                        <Star className="h-3 w-3 fill-amber-400" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="text-neutral-300 leading-relaxed">"{rev.comment}"</p>
                    <div className="text-[11px] text-neutral-500">{rev.date}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT SIDEBAR (4 cols): Venue Identity Hero + Real-Time Mutex/Semaphore Engine + Booking Form */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            
            {/* 1. Venue-Specific Sidebar Hero Card */}
            <div
              className="overflow-hidden rounded-2xl border bg-[#141816] shadow-2xl"
              style={{ borderColor: `${theme.accentHex}4d` }}
            >
              <div className="relative h-48 w-full bg-neutral-900">
                <img
                  src={theme.heroImageUrl || restaurant.coverImage || IMAGES.lakesideBistroPatio}
                  alt={`${restaurant.name} — ${theme.architectureLabel}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141816] via-[#141816]/45 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-[11px] font-medium" style={{ color: theme.accentHex }}>
                    {theme.architectureLabel} · {restaurant.cuisines.join(' · ')}
                  </div>
                  <h2 className="text-xl font-bold text-white font-serif-display tracking-tight mt-0.5">
                    {restaurant.name}
                  </h2>
                </div>
              </div>

              <div className="p-4 space-y-2 text-xs text-neutral-300 border-t border-neutral-800/80">
                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: theme.accentHex }} />
                  <span>{restaurant.address}</span>
                </div>
                <div className="text-[11px] text-neutral-400">
                  Seat View: <span className="text-neutral-200">{theme.seatViewSummary}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-1">
                  <span>Hours: {restaurant.openingHours}</span>
                  <span className="font-mono tabular-nums text-[#EEE6D9]">₹{restaurant.costForTwo} for two</span>
                </div>
              </div>
            </div>

            {/* 2. Real-Time Mutex Locking & Counting Semaphore Telemetry */}
            <div className="rounded-2xl border border-neutral-800 bg-[#141816] p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[#C7A879]" />
                  <h3 className="text-sm font-bold text-white">Concurrency & Capacity Control</h3>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-emerald-400 font-semibold">
                  Semaphore Sync
                </span>
              </div>

              {/* Dynamic Counting Semaphore Capacity Meter */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Counting Semaphore Permits</span>
                  <span className="font-mono tabular-nums font-bold text-white">
                    {concurrencyMetrics.availableTables} / {concurrencyMetrics.totalTables} Tables ({concurrencyMetrics.availableSeats} Seats)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-900 overflow-hidden border border-neutral-800">
                  <div
                    className="h-full bg-[#C7A879] transition-all duration-300"
                    style={{
                      width: `${
                        concurrencyMetrics.totalTables > 0
                          ? (concurrencyMetrics.availableTables / concurrencyMetrics.totalTables) * 100
                          : 0
                      }%`
                    }}
                  />
                </div>

                {/* Per-Capacity Bucket Semaphore Counts */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {concurrencyMetrics.buckets.map(b => (
                    <div key={b.cap} className="p-2 rounded-lg bg-neutral-950 border border-neutral-800/80 text-center">
                      <div className="text-[10px] text-neutral-500">{b.cap}-Top Pool</div>
                      <div className="text-xs font-mono tabular-nums font-bold text-white mt-0.5">
                        {b.available}/{b.total}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Mutex Locks List */}
              <div className="space-y-2 pt-2 border-t border-neutral-800">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-medium">Active Mutex Preview Locks</span>
                  <span className="font-mono tabular-nums text-[11px] text-neutral-300">
                    {concurrencyMetrics.lockedTables.length} Locked
                  </span>
                </div>

                {concurrencyMetrics.lockedTables.length === 0 ? (
                  <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-500 text-[11px]">
                    No active preview mutex locks. Click any 3D table to acquire lock.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {concurrencyMetrics.lockedTables.map(lt => {
                      const isSelf = lt.lockedByUserId === 'You_Guest';
                      return (
                        <div
                          key={lt.id}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] ${
                            isSelf
                              ? 'bg-[#C7A879]/10 border-[#C7A879]/40 text-[#EEE6D9]'
                              : 'bg-rose-950/25 border-rose-500/30 text-rose-200'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <Lock className={`h-3 w-3 ${isSelf ? 'text-[#C7A879]' : 'text-rose-400'}`} />
                            <span className="font-mono font-bold">{lt.tableNumber}</span>
                            <span className="text-neutral-400">·</span>
                            <span>{isSelf ? 'Held by You' : 'LOCKED FOR PREVIEW'}</span>
                          </div>
                          <span className="font-mono font-semibold">{lt.lockedByUserId}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Real-Time Contention Demo Trigger */}
                {demoMutexTargetTable && (
                  <button
                    type="button"
                    onClick={() => toggleSimulatedPreviewLock(restaurant.id, demoMutexTargetTable.id, 'User_99')}
                    className="w-full mt-1 py-2 px-3 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {demoMutexTargetTable.lockedByUserId === 'User_99' ? (
                      <>
                        <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Release User_99 Mutex Lock ({demoMutexTargetTable.tableNumber})</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 text-rose-400" />
                        <span>Simulate User_99 Mutex Lock ({demoMutexTargetTable.tableNumber})</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* 3. Instant Table Reservation Card */}
            <div className="rounded-2xl border border-neutral-800 bg-[#141816] p-5 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Reserve Dining Table</h3>
                  <p className="text-[11px] text-neutral-400">
                    {selectedTableObj
                      ? `Holding Table ${selectedTableObj.tableNumber} via Mutex Lock`
                      : 'Select a table from the 3D view or auto-allocate'}
                  </p>
                </div>
                <Calendar className="h-4 w-4 text-[#C7A879]" />
              </div>

              {lastCreatedBookingCode ? (
                <div className="rounded-xl bg-emerald-950/30 border border-emerald-800/50 p-5 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
                  <h4 className="text-sm font-bold text-white">Reservation Confirmed</h4>
                  <p className="text-xs text-neutral-300">
                    {lastBookedTableNum
                      ? `Table ${lastBookedTableNum} reserved at ${restaurant.name} for ${resGuests} guests on ${resDate} at ${resTime}.`
                      : `Table held at ${restaurant.name} for ${resGuests} guests on ${resDate} at ${resTime}.`}
                  </p>
                  <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                    <span className="text-[10px] text-neutral-500 block">Booking Confirmation Code</span>
                    <span className="text-base font-mono font-bold text-[#C7A879]">{lastCreatedBookingCode}</span>
                  </div>
                  <button
                    onClick={() => {
                      setLastCreatedBookingCode(null);
                      setLastBookedTableNum(null);
                      setSelectedTableId(null);
                      setSelectedTableNumber(null);
                    }}
                    className="w-full py-2 text-xs font-semibold text-neutral-300 bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors"
                  >
                    Make Another Booking
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookTable} className="space-y-3.5 text-xs">
                  {selectedTableObj && (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#C7A879]/10 border border-[#C7A879]/40">
                      <div className="flex items-center gap-2">
                        <Eye className="h-3.5 w-3.5 text-[#C7A879]" />
                        <span className="text-white font-semibold">
                          Table {selectedTableObj.tableNumber}
                        </span>
                        <span className="text-neutral-400">·</span>
                        <span className="text-neutral-300">{selectedTableObj.experienceTag || selectedTableObj.section}</span>
                      </div>
                      <span className="font-mono tabular-nums text-[#C7A879]">{selectedTableObj.capacity}P</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-neutral-400">Date</label>
                      <input
                        type="date"
                        value={resDate}
                        onChange={e => setResDate(e.target.value)}
                        required
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-neutral-400">Time Slot</label>
                      <select
                        value={resTime}
                        onChange={e => setResTime(e.target.value)}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                      >
                        <option value="12:30 PM">12:30 PM (Lunch)</option>
                        <option value="01:30 PM">01:30 PM (Lunch)</option>
                        <option value="05:30 PM">05:30 PM (Sunset)</option>
                        <option value="07:00 PM">07:00 PM (Dinner)</option>
                        <option value="08:00 PM">08:00 PM (Dinner)</option>
                        <option value="09:00 PM">09:00 PM (Late)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-neutral-400">Guests</label>
                      <select
                        value={resGuests}
                        onChange={e => setResGuests(Number(e.target.value))}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 8].map(n => (
                          <option key={n} value={n}>{n} Guests</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-neutral-400">Seating Zone</label>
                      <select
                        value={resSeating}
                        onChange={e => setResSeating(e.target.value as any)}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                      >
                        <option value="Indoor A/C">Indoor A/C</option>
                        <option value="Outdoor Patio">Outdoor Patio</option>
                        <option value="Rooftop Terrace">Rooftop Terrace</option>
                        <option value="Private Dining">Private Dining</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-neutral-400">Primary Diner Name</label>
                    <input
                      type="text"
                      value={resName}
                      onChange={e => setResName(e.target.value)}
                      required
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-neutral-400">Contact Phone</label>
                    <input
                      type="tel"
                      value={resPhone}
                      onChange={e => setResPhone(e.target.value)}
                      required
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none font-mono tabular-nums"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-neutral-400">Special Requests (Optional)</label>
                    <input
                      type="text"
                      value={resNotes}
                      onChange={e => setResNotes(e.target.value)}
                      placeholder="e.g. Anniversary, window sunset seat"
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-bold text-[#141816] bg-[#C7A879] hover:bg-[#DFCAA7] rounded-lg transition-colors shadow-sm"
                  >
                    {selectedTableObj
                      ? `Confirm Table ${selectedTableObj.tableNumber}`
                      : 'Confirm Table Reservation'}
                  </button>
                </form>
              )}
            </div>

            {/* 4. Live Walk-in Waitlist Queue */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">Walk-in Waitlist Queue</h4>
                  <p className="text-[11px] text-neutral-400">Join remotely before arriving</p>
                </div>
                <span className="text-sm font-bold font-mono tabular-nums text-[#C7A879]">
                  ~{restaurant.currentWaitTimeMinutes}m wait
                </span>
              </div>

              {waitTokenNum ? (
                <div className="rounded-xl bg-[#C7A879]/10 border border-[#C7A879]/30 p-3.5 text-center space-y-1.5">
                  <Sparkles className="mx-auto h-5 w-5 text-[#C7A879]" />
                  <div className="text-sm font-bold text-white">Queue Token: {waitTokenNum}</div>
                  <p className="text-xs text-neutral-300">Held for {waitGuests} guests.</p>
                </div>
              ) : (
                <form onSubmit={handleJoinWaitlist} className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={waitName}
                      onChange={e => setWaitName(e.target.value)}
                      required
                      placeholder="Your Name"
                      className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                    />
                    <select
                      value={waitGuests}
                      onChange={e => setWaitGuests(Number(e.target.value))}
                      className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 6, 8].map(n => (
                        <option key={n} value={n}>{n} Guests</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 text-xs font-semibold text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors border border-neutral-700"
                  >
                    Join Walk-in Queue
                  </button>
                </form>
              )}
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
};
