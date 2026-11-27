/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { RestaurantCard } from '../discovery/RestaurantCard.tsx';
import { Reservation } from '../../types/index.ts';
import { IMAGES } from '../../data/assets.ts';
import {
  User,
  Calendar,
  Heart,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Utensils,
  Copy,
  Check,
  Search,
  Filter,
  Sparkles,
  QrCode,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Layers,
  History,
  RotateCcw,
  SlidersHorizontal,
  X
} from 'lucide-react';

export const CustomerProfileView: React.FC = () => {
  const {
    favoriteRestaurantIds,
    restaurants,
    reservations,
    cancelReservation,
    queueTokens,
    leaveWaitlist,
    openRestaurantDetail,
    setCurrentView,
    showToast
  } = useDineFlow();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal states
  const [cancellationTarget, setCancellationTarget] = useState<Reservation | null>(null);
  const [cancellationReason, setCancellationReason] = useState<string>('Change in schedule or dining plans');
  const [customReasonText, setCustomReasonText] = useState<string>('');
  const [activeDigitalPass, setActiveDigitalPass] = useState<Reservation | null>(null);

  const savedRestaurants = useMemo(() => {
    return restaurants.filter(r => favoriteRestaurantIds.includes(r.id));
  }, [restaurants, favoriteRestaurantIds]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = reservations.length;
    const upcoming = reservations.filter(r => r.status === 'Confirmed' || r.status === 'Seated').length;
    const completed = reservations.filter(r => r.status === 'Completed').length;
    const cancelled = reservations.filter(r => r.status === 'Cancelled').length;
    return { total, upcoming, completed, cancelled };
  }, [reservations]);

  // Filtered reservations based on tab, status, and search query
  const filteredReservations = useMemo(() => {
    return reservations.filter(res => {
      // Tab filter
      if (activeTab === 'upcoming') {
        if (res.status !== 'Confirmed' && res.status !== 'Seated') return false;
      } else if (activeTab === 'past') {
        if (res.status !== 'Completed' && res.status !== 'Cancelled') return false;
      }

      // Status chip filter
      if (statusFilter !== 'ALL' && res.status !== statusFilter) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesRestaurant = res.restaurantName.toLowerCase().includes(q);
        const matchesCode = res.bookingCode.toLowerCase().includes(q);
        const matchesTable = res.tableNumber ? res.tableNumber.toLowerCase().includes(q) : false;
        const matchesDate = res.date.toLowerCase().includes(q);
        if (!matchesRestaurant && !matchesCode && !matchesTable && !matchesDate) {
          return false;
        }
      }

      return true;
    });
  }, [reservations, activeTab, statusFilter, searchQuery]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Copied booking code ${code} to clipboard!`, 'info');
    setTimeout(() => {
      setCopiedCode(prev => (prev === code ? null : prev));
    }, 2500);
  };

  const handleConfirmCancellation = () => {
    if (!cancellationTarget) return;
    const finalReason = cancellationReason === 'Other' 
      ? (customReasonText.trim() || 'Customer requested cancellation')
      : cancellationReason;

    cancelReservation(cancellationTarget.id, finalReason);
    setCancellationTarget(null);
    setCancellationReason('Change in schedule or dining plans');
    setCustomReasonText('');
  };

  return (
    <div className="w-full py-10 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-neutral-800">
          <div className="flex items-center gap-5">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C7A879] to-[#8C6B3E] text-neutral-950 font-bold text-2xl shadow-xl shadow-[#C7A879]/20 border border-[#C7A879]/40">
              SV
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-neutral-950 ring-2 ring-neutral-950">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-serif-display">
                  Snehith Vuppula
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#C7A879]/15 text-[#C7A879] border border-[#C7A879]/30">
                  SAHORA Privé Member
                </span>
              </div>
              <p className="mt-1 text-xs text-neutral-400">
                vuppulasnehith@gmail.com · +91 98490 12345 · Greater Warangal, Telangana
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-neutral-400">
                <span className="flex items-center gap-1 text-[#C7A879]">
                  <Sparkles className="h-3 w-3" />
                  <span>VIP Priority Table Allocations</span>
                </span>
                <span aria-hidden="true" className="text-neutral-700">·</span>
                <span>Immediate Counting Semaphore Access</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setCurrentView('explore')}
              className="flex-1 md:flex-none px-4 py-2.5 text-xs font-bold text-neutral-950 bg-[#C7A879] hover:bg-[#d6bb8f] rounded-xl transition-all shadow-sm shadow-[#C7A879]/20 flex items-center justify-center gap-2"
            >
              <Utensils className="h-3.5 w-3.5" />
              <span>Explore Restaurants</span>
            </button>
          </div>
        </div>

        {/* Metrics Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/40 backdrop-blur-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 block">Total Bookings</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold font-mono-numbers text-white">{stats.total}</span>
              <Calendar className="h-4 w-4 text-neutral-600" />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/15 backdrop-blur-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 block">Upcoming / Active</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold font-mono-numbers text-emerald-300">{stats.upcoming}</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/40 backdrop-blur-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 block">Dining Completed</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold font-mono-numbers text-neutral-200">{stats.completed}</span>
              <CheckCircle2 className="h-4 w-4 text-neutral-500" />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/40 backdrop-blur-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 block">Cancelled Bookings</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold font-mono-numbers text-neutral-400">{stats.cancelled}</span>
              <XCircle className="h-4 w-4 text-neutral-600" />
            </div>
          </div>
        </div>

        {/* Section 1: Detailed Table Reservations List */}
        <div className="mt-12 space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#C7A879]" />
                <h2 className="text-xl font-bold text-white tracking-tight font-serif-display">
                  Table Reservations & Passes
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Real-time booking management, 3D table assignments, and cancellation controls
              </p>
            </div>

            {/* Tab navigation: Upcoming vs Past History vs All */}
            <div className="flex items-center p-1 rounded-xl bg-neutral-950 border border-neutral-800 self-start md:self-auto">
              <button
                type="button"
                onClick={() => { setActiveTab('upcoming'); setStatusFilter('ALL'); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'upcoming'
                    ? 'bg-[#C7A879] text-neutral-950 font-bold shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>Upcoming</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  activeTab === 'upcoming' ? 'bg-neutral-950/20 text-neutral-950 font-bold' : 'bg-neutral-800 text-neutral-400'
                }`}>
                  {stats.upcoming}
                </span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('past'); setStatusFilter('ALL'); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'past'
                    ? 'bg-[#C7A879] text-neutral-950 font-bold shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <History className="h-3 w-3" />
                <span>Past History</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  activeTab === 'past' ? 'bg-neutral-950/20 text-neutral-950 font-bold' : 'bg-neutral-800 text-neutral-400'
                }`}>
                  {stats.completed + stats.cancelled}
                </span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('all'); setStatusFilter('ALL'); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'all'
                    ? 'bg-[#C7A879] text-neutral-950 font-bold shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>All ({stats.total})</span>
              </button>
            </div>
          </div>

          {/* Sub-bar: Search & Status Filter Chips */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-neutral-900/50 border border-neutral-800/80">
            
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search restaurant or booking code..."
                className="w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-[#C7A879] focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
              <span className="text-[10px] text-neutral-500 uppercase tracking-wider mr-1 hidden lg:inline">Status:</span>
              {['ALL', 'Confirmed', 'Seated', 'Completed', 'Cancelled'].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg whitespace-nowrap transition-colors ${
                    statusFilter === s
                      ? 'bg-neutral-800 text-white font-semibold border border-neutral-700'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                  }`}
                >
                  {s === 'ALL' ? 'All Statuses' : s}
                </button>
              ))}
            </div>

          </div>

          {/* Reservations Cards List */}
          {filteredReservations.length === 0 ? (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/30 p-12 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-800 text-neutral-400">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">No Reservations Found</h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-md mx-auto">
                  {searchQuery || statusFilter !== 'ALL'
                    ? 'No bookings match your current search and filter criteria. Try resetting filters.'
                    : activeTab === 'upcoming'
                    ? 'You have no active upcoming dining reservations. Reserve a table at our partner venues.'
                    : 'No past reservation history logged under this profile.'}
                </p>
              </div>
              <button
                onClick={() => setCurrentView('explore')}
                className="px-4 py-2 text-xs font-bold text-neutral-950 bg-[#C7A879] hover:bg-[#d6bb8f] rounded-xl transition-colors"
              >
                Browse & Reserve Tables
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredReservations.map(res => {
                const restObj = restaurants.find(r => r.id === res.restaurantId);
                const isConfirmed = res.status === 'Confirmed';
                const isSeated = res.status === 'Seated';
                const isCompleted = res.status === 'Completed';
                const isCancelled = res.status === 'Cancelled';

                return (
                  <div
                    key={res.id}
                    className="flex flex-col justify-between rounded-2xl border border-neutral-800/90 bg-neutral-900/70 p-5 space-y-4 text-xs transition-all hover:border-neutral-700 hover:bg-neutral-900/90 shadow-lg backdrop-blur-sm"
                  >
                    <div className="space-y-3">
                      
                      {/* Top Bar: Restaurant Info & Status Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <img
                            src={restObj?.coverImage || IMAGES.heroDining}
                            alt={res.restaurantName}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-xl object-cover shrink-0 border border-neutral-800"
                          />
                          <div>
                            <h3 className="text-base font-bold text-white tracking-tight leading-snug">
                              {res.restaurantName}
                            </h3>
                            <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 mt-0.5">
                              <MapPin className="h-3 w-3 text-[#C7A879]" />
                              <span>{restObj?.area || 'Warangal'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap flex items-center gap-1 shrink-0 ${
                            isConfirmed
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : isSeated
                              ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                              : isCompleted
                              ? 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                              : 'bg-red-500/15 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {isConfirmed && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                          {isSeated && <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />}
                          {isCompleted && <CheckCircle2 className="h-3 w-3" />}
                          {isCancelled && <XCircle className="h-3 w-3" />}
                          <span>{res.status}</span>
                        </span>
                      </div>

                      {/* Booking Code & Digital Pass Button */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-neutral-500 uppercase tracking-wider block">Booking Confirmation</span>
                          <span className="font-mono font-bold text-sm text-[#C7A879] tracking-wider">
                            {res.bookingCode}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(res.bookingCode)}
                            title="Copy Booking Code"
                            className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                          >
                            {copiedCode === res.bookingCode ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveDigitalPass(res)}
                            title="View Digital Table Pass"
                            className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-[#C7A879] transition-colors flex items-center gap-1"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Reservation Details Grid */}
                      <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-neutral-950/50 border border-neutral-800/60 text-xs">
                        <div>
                          <span className="text-[10px] text-neutral-500 uppercase tracking-wider block">Date & Time</span>
                          <div className="flex items-center gap-1 font-semibold text-white mt-0.5">
                            <Clock className="h-3 w-3 text-[#C7A879]" />
                            <span>{res.timeSlot}</span>
                          </div>
                          <span className="text-[11px] text-neutral-400 block">{res.date}</span>
                        </div>

                        <div>
                          <span className="text-[10px] text-neutral-500 uppercase tracking-wider block">Assigned Table</span>
                          <div className="flex items-center gap-1 font-semibold text-white mt-0.5">
                            <Utensils className="h-3 w-3 text-[#C7A879]" />
                            <span>{res.tableNumber ? `Table ${res.tableNumber}` : 'Auto-Allocated'}</span>
                          </div>
                          <span className="text-[11px] text-neutral-400 block truncate">
                            {res.guestCount} Guests · {res.seatingPreference}
                          </span>
                        </div>
                      </div>

                      {/* Special Requests or Occasion Notes */}
                      {res.specialRequests && (
                        <div className="p-2.5 rounded-lg bg-neutral-950/40 border border-neutral-800/40 text-[11px] text-neutral-300">
                          <span className="text-neutral-500 font-medium">Guest Note: </span>
                          <span>"{res.specialRequests}"</span>
                        </div>
                      )}

                      {/* Cancellation Reason if Cancelled */}
                      {isCancelled && res.cancellationReason && (
                        <div className="p-2.5 rounded-lg bg-red-950/20 border border-red-900/30 text-[11px] text-red-300 space-y-0.5">
                          <span className="text-red-400 font-semibold block text-[10px] uppercase tracking-wider">
                            Cancellation Reason
                          </span>
                          <p>{res.cancellationReason}</p>
                        </div>
                      )}

                    </div>

                    {/* Card Actions Footer */}
                    <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => openRestaurantDetail(res.restaurantId)}
                        className="text-xs font-semibold text-[#C7A879] hover:text-[#d6bb8f] transition-colors flex items-center gap-1"
                      >
                        <span>View Venue & 3D Floor</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>

                      {isConfirmed && (
                        <button
                          onClick={() => setCancellationTarget(res)}
                          className="px-2.5 py-1 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/20"
                        >
                          Cancel Booking
                        </button>
                      )}

                      {(isCompleted || isCancelled) && (
                        <button
                          onClick={() => openRestaurantDetail(res.restaurantId)}
                          className="px-2.5 py-1 text-xs font-medium text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors"
                        >
                          Book Again
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Section 2: Walk-in Queue Tokens */}
        {queueTokens.length > 0 && (
          <div className="mt-14 space-y-4">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 font-serif-display">
              <Clock className="h-5 w-5 text-[#C7A879]" />
              <span>Virtual Walk-in Queue Tokens ({queueTokens.length})</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {queueTokens.map(token => (
                <div
                  key={token.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {token.restaurantName}
                      </h3>
                      <div className="text-[11px] text-neutral-400 mt-0.5">
                        Token: <strong className="text-[#C7A879] font-mono text-sm">{token.tokenNumber}</strong>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      {token.status}
                    </span>
                  </div>

                  <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-neutral-500 uppercase block">Queue Position</span>
                      <strong className="text-white text-base">#{token.positionInQueue} in line</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-neutral-500 uppercase block">Estimated Wait</span>
                      <strong className="text-[#C7A879] text-base font-mono-numbers">~{token.estimatedWaitMinutes} min</strong>
                    </div>
                  </div>

                  {token.status === 'Waiting' && (
                    <button
                      onClick={() => leaveWaitlist(token.id)}
                      className="w-full py-2 text-xs font-medium text-neutral-400 hover:text-red-400 hover:bg-neutral-950 rounded-lg transition-colors border border-transparent hover:border-neutral-800"
                    >
                      Leave Waitlist
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Saved / Favourite Restaurants */}
        <div className="mt-14 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 font-serif-display">
                <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                <span>Saved Restaurants ({savedRestaurants.length})</span>
              </h2>
              <p className="text-xs text-neutral-400">
                Your bookmarked spots for quick reservations
              </p>
            </div>
          </div>

          {savedRestaurants.length === 0 ? (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-8 text-center text-xs text-neutral-400">
              You haven't favorited any restaurants yet. Click the heart icon on any restaurant card.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedRestaurants.map(restaurant => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Cancellation Confirmation Modal */}
      {cancellationTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl space-y-5 text-xs text-neutral-300">
            
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Cancel Reservation?</h3>
                  <p className="text-xs text-neutral-400">Booking Code: {cancellationTarget.bookingCode}</p>
                </div>
              </div>
              <button
                onClick={() => setCancellationTarget(null)}
                className="text-neutral-400 hover:text-white p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-1">
              <div className="text-white font-semibold">{cancellationTarget.restaurantName}</div>
              <div className="text-neutral-400">
                {cancellationTarget.date} · {cancellationTarget.timeSlot} · {cancellationTarget.guestCount} Guests
                {cancellationTarget.tableNumber && ` · Table ${cancellationTarget.tableNumber}`}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                Please tell us the reason for cancellation:
              </label>

              <div className="space-y-1.5">
                {[
                  'Change in schedule or dining plans',
                  'Party size changed / guests unable to join',
                  'Found an alternative dining venue',
                  'Emergency travel or meeting conflict',
                  'Other'
                ].map(reason => (
                  <label
                    key={reason}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors ${
                      cancellationReason === reason
                        ? 'bg-[#C7A879]/10 border-[#C7A879]/50 text-white'
                        : 'bg-neutral-900/40 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancel_reason"
                      value={reason}
                      checked={cancellationReason === reason}
                      onChange={() => setCancellationReason(reason)}
                      className="accent-[#C7A879]"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>

              {cancellationReason === 'Other' && (
                <textarea
                  value={customReasonText}
                  onChange={e => setCustomReasonText(e.target.value)}
                  placeholder="Please specify additional details..."
                  className="w-full mt-2 rounded-lg border border-neutral-800 bg-neutral-900 p-2.5 text-white placeholder-neutral-500 focus:border-[#C7A879] focus:outline-none"
                  rows={2}
                />
              )}
            </div>

            <p className="text-[11px] text-neutral-400 leading-relaxed bg-neutral-900/40 p-2.5 rounded-lg border border-neutral-800">
              ⚠️ <strong>Note:</strong> Cancelling will immediately release{' '}
              {cancellationTarget.tableNumber ? `Table ${cancellationTarget.tableNumber}` : 'your allocated table'}{' '}
              back to the counting semaphore table allocation engine for other waiting guests.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancellationTarget(null)}
                className="px-4 py-2 rounded-xl text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 font-medium transition-colors"
              >
                Keep Reservation
              </button>

              <button
                type="button"
                onClick={handleConfirmCancellation}
                className="px-4 py-2 rounded-xl text-white bg-red-600 hover:bg-red-500 font-bold transition-colors shadow-sm shadow-red-600/30"
              >
                Confirm Cancellation
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Digital Table Pass QR Modal */}
      {activeDigitalPass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl border border-[#C7A879]/40 bg-gradient-to-b from-[#1C221F] to-[#121614] p-6 shadow-2xl space-y-5 text-center text-xs text-neutral-300 relative">
            <button
              onClick={() => setActiveDigitalPass(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-1 pt-2">
              <span className="text-[10px] font-bold tracking-widest text-[#C7A879] uppercase">
                SAHORA DIGITAL DINING PASS
              </span>
              <h3 className="text-lg font-bold text-white tracking-tight font-serif-display">
                {activeDigitalPass.restaurantName}
              </h3>
            </div>

            {/* Stylized QR Code Graphic */}
            <div className="mx-auto w-44 h-44 rounded-2xl bg-white p-3 flex flex-col items-center justify-center shadow-lg">
              <div className="w-full h-full border-4 border-neutral-950 p-2 flex flex-col items-center justify-center relative">
                <QrCode className="h-28 w-28 text-neutral-950" />
                <span className="text-[9px] font-mono font-bold text-neutral-950 mt-1">
                  {activeDigitalPass.bookingCode}
                </span>
              </div>
            </div>

            <div className="bg-neutral-950/70 p-3.5 rounded-xl border border-neutral-800/80 space-y-1 text-left">
              <div className="flex justify-between">
                <span className="text-neutral-500">Primary Diner:</span>
                <span className="text-white font-medium">{activeDigitalPass.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Date & Time:</span>
                <span className="text-white font-medium">{activeDigitalPass.date} · {activeDigitalPass.timeSlot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Party & Zone:</span>
                <span className="text-[#C7A879] font-medium">
                  {activeDigitalPass.guestCount} Guests · {activeDigitalPass.seatingPreference}
                </span>
              </div>
              {activeDigitalPass.tableNumber && (
                <div className="flex justify-between border-t border-neutral-800/60 pt-1 mt-1">
                  <span className="text-neutral-500">Allocated Table:</span>
                  <span className="text-[#C7A879] font-bold">Table {activeDigitalPass.tableNumber}</span>
                </div>
              )}
            </div>

            <p className="text-[10px] text-neutral-500 leading-tight">
              Present this digital dining pass at the restaurant reception desk upon arrival for instant Maitre D' check-in.
            </p>

            <button
              onClick={() => setActiveDigitalPass(null)}
              className="w-full py-2.5 text-xs font-bold text-neutral-950 bg-[#C7A879] hover:bg-[#d6bb8f] rounded-xl transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
