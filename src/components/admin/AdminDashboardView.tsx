/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { Restaurant, Reservation, VerificationStatus } from '../../types/index.ts';
import {
  ShieldCheck,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  Ban,
  Edit2,
  ExternalLink,
  RotateCcw,
  Building2,
  CalendarDays,
  Users,
  CheckCircle2,
  UserCheck,
  X,
  ArrowRight
} from 'lucide-react';

type AdminWorkspaceTab = 'owner-reservations' | 'all-reservations' | 'listings';

export const AdminDashboardView: React.FC = () => {
  const {
    restaurants,
    partnerRestaurantId,
    setPartnerRestaurantId,
    updateRestaurantVerification,
    updateRestaurantDetails,
    resetDemoData,
    openRestaurantDetail,
    reservations,
    updateReservationStatus,
    cancelReservation,
    showToast
  } = useDineFlow();

  // "Which restaurant do you own?" form state — prompted immediately when Admin page is opened
  const [ownerConfirmed, setOwnerConfirmed] = useState<boolean>(false);
  const [ownerRestaurantChoice, setOwnerRestaurantChoice] = useState<string>(partnerRestaurantId || 'res-lakeside-bistro');
  const [ownerNameInput, setOwnerNameInput] = useState<string>('Snehith Vuppula');
  const [ownerEmailInput, setOwnerEmailInput] = useState<string>('owner@sahora.in');
  const [ownerRestaurantFilter, setOwnerRestaurantFilter] = useState<string>('');

  const [activeTab, setActiveTab] = useState<AdminWorkspaceTab>('owner-reservations');
  const [resvStatusFilter, setResvStatusFilter] = useState<'All' | Reservation['status']>('All');
  const [resvSearchQuery, setResvSearchQuery] = useState<string>('');

  // Candidate Listings & Verification state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | VerificationStatus>('All');
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);

  const [editName, setEditName] = useState('');
  const [editArea, setEditArea] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCost, setEditCost] = useState(300);
  const [editStatus, setEditStatus] = useState<VerificationStatus>('Verified');

  const ownedRestaurant = useMemo(
    () => restaurants.find(r => r.id === partnerRestaurantId) || restaurants[0],
    [restaurants, partnerRestaurantId]
  );

  const ownerSelectionOptions = useMemo(() => {
    const q = ownerRestaurantFilter.trim().toLowerCase();
    if (!q) return restaurants;
    return restaurants.filter(
      r => r.name.toLowerCase().includes(q) || r.area.toLowerCase().includes(q)
    );
  }, [restaurants, ownerRestaurantFilter]);

  const handleConfirmOwnership = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerRestaurantChoice) return;
    setPartnerRestaurantId(ownerRestaurantChoice);
    setOwnerConfirmed(true);
    setActiveTab('owner-reservations');
    const chosen = restaurants.find(r => r.id === ownerRestaurantChoice);
    showToast(`Owner console loaded for ${chosen?.name || 'selected restaurant'}.`, 'success');
  };

  // Reservations scoped to owned restaurant OR all restaurants depending on tab
  const displayedReservations = useMemo(() => {
    const base =
      activeTab === 'all-reservations'
        ? reservations
        : reservations.filter(r => r.restaurantId === ownedRestaurant?.id);

    return base.filter(r => {
      const matchesStatus = resvStatusFilter === 'All' || r.status === resvStatusFilter;
      const q = resvSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        r.bookingCode.toLowerCase().includes(q) ||
        r.restaurantName.toLowerCase().includes(q) ||
        (r.tableNumber || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [reservations, activeTab, ownedRestaurant, resvStatusFilter, resvSearchQuery]);

  const ownedStats = useMemo(() => {
    const list =
      activeTab === 'all-reservations'
        ? reservations
        : reservations.filter(r => r.restaurantId === ownedRestaurant?.id);
    return {
      total: list.length,
      confirmed: list.filter(r => r.status === 'Confirmed').length,
      seated: list.filter(r => r.status === 'Seated').length,
      completed: list.filter(r => r.status === 'Completed').length,
      cancelled: list.filter(r => r.status === 'Cancelled').length,
      covers: list.filter(r => r.status !== 'Cancelled').reduce((acc, r) => acc + r.guestCount, 0)
    };
  }, [reservations, activeTab, ownedRestaurant]);

  const filteredListings = restaurants.filter(r => {
    const matchesQuery =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.area.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.verificationStatus === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const countVerified = restaurants.filter(r => r.verificationStatus === 'Verified').length;
  const countPending = restaurants.filter(r => r.verificationStatus === 'Pending Review').length;
  const countUnverified = restaurants.filter(r => r.verificationStatus === 'Unverified').length;
  const countSuspended = restaurants.filter(r => r.verificationStatus === 'Suspended').length;

  const startEdit = (r: Restaurant) => {
    setEditingRestaurant(r);
    setEditName(r.name);
    setEditArea(r.area);
    setEditAddress(r.address);
    setEditCost(r.avgCostPerPerson);
    setEditStatus(r.verificationStatus);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRestaurant) return;
    updateRestaurantDetails(editingRestaurant.id, {
      name: editName,
      area: editArea,
      address: editAddress,
      avgCostPerPerson: editCost,
      costForTwo: editCost * 2,
      verificationStatus: editStatus
    });
    setEditingRestaurant(null);
  };

  return (
    <div className="w-full pb-20">
      {/* Top Admin & Hotel Owner Header */}
      <div className="border-b border-neutral-800 bg-neutral-900/80 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-[#C7A879] font-medium tracking-wide">
                SAHORA Hotel Owner & Administration Console
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                {ownerConfirmed && ownedRestaurant
                  ? `${ownedRestaurant.name} — Reservations & Venue Control`
                  : 'Hotel Owner Verification & Reservations Portal'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {ownerConfirmed && (
              <button
                type="button"
                onClick={() => setOwnerConfirmed(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C7A879]/40 bg-[#C7A879]/10 text-[#DFCAA7] hover:bg-[#C7A879]/20 font-medium"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Change Owned Restaurant</span>
              </button>
            )}
            <button
              type="button"
              onClick={resetDemoData}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-800 text-neutral-200 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* HOTEL OWNER VERIFICATION FORM: Asked immediately when Admin page opens */}
        {!ownerConfirmed && (
          <section className="rounded-2xl border border-[#C7A879]/40 bg-[#141816] p-6 sm:p-8 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs font-medium text-[#C7A879] tracking-wide">
                  Hotel Owner Access Verification
                </div>
                <h2 className="text-2xl font-bold text-white font-serif-display tracking-tight">
                  Which restaurant do you own?
                </h2>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Identify your property below to view live guest reservations, assigned 3D tables, party sizes, and table check-in controls for your venue.
                </p>

                <div className="pt-3 border-t border-neutral-800 space-y-2 text-xs text-neutral-400">
                  <div className="flex items-center justify-between">
                    <span>Total Reservations Across SAHORA</span>
                    <span className="font-mono tabular-nums font-bold text-white">{reservations.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Verified Active Venues</span>
                    <span className="font-mono tabular-nums font-bold text-emerald-400">{countVerified}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleConfirmOwnership} className="lg:col-span-7 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="owner-name" className="text-[11px] font-medium text-neutral-400">
                      Owner / Manager Full Name
                    </label>
                    <input
                      id="owner-name"
                      type="text"
                      value={ownerNameInput}
                      onChange={e => setOwnerNameInput(e.target.value)}
                      required
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="owner-email" className="text-[11px] font-medium text-neutral-400">
                      Business Email
                    </label>
                    <input
                      id="owner-email"
                      type="email"
                      value={ownerEmailInput}
                      onChange={e => setOwnerEmailInput(e.target.value)}
                      required
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white focus:border-[#C7A879] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="owned-restaurant-select" className="text-[11px] font-medium text-[#C7A879]">
                    Which restaurant do you own? (Select your venue)
                  </label>
                  <input
                    type="text"
                    value={ownerRestaurantFilter}
                    onChange={e => setOwnerRestaurantFilter(e.target.value)}
                    placeholder="Filter venues by name or neighborhood..."
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-white placeholder-neutral-500 focus:border-[#C7A879] focus:outline-none mb-2"
                  />
                  <select
                    id="owned-restaurant-select"
                    value={ownerRestaurantChoice}
                    onChange={e => setOwnerRestaurantChoice(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#C7A879]/40 bg-neutral-950 px-3 py-2.5 text-sm text-white font-medium focus:border-[#C7A879] focus:outline-none"
                  >
                    {ownerSelectionOptions.map(r => {
                      const count = reservations.filter(resv => resv.restaurantId === r.id).length;
                      return (
                        <option key={r.id} value={r.id}>
                          {r.name} — {r.area} ({count} reservations)
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOwnerConfirmed(true);
                      setActiveTab('all-reservations');
                    }}
                    className="px-4 py-2 rounded-lg border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-medium"
                  >
                    View All Platform Reservations (Super Admin)
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#C7A879] hover:bg-[#DFCAA7] text-[#141816] font-bold flex items-center gap-2 transition-colors"
                  >
                    <span>Show My Restaurant Reservations</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-neutral-950 border border-neutral-800 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('owner-reservations')}
              className={`px-3.5 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                activeTab === 'owner-reservations'
                  ? 'bg-[#C7A879] text-[#141816] font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>
                {ownedRestaurant?.name} Reservations ({reservations.filter(r => r.restaurantId === ownedRestaurant?.id).length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('all-reservations')}
              className={`px-3.5 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                activeTab === 'all-reservations'
                  ? 'bg-[#C7A879] text-[#141816] font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              All Platform Reservations ({reservations.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('listings')}
              className={`px-3.5 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                activeTab === 'listings'
                  ? 'bg-[#C7A879] text-[#141816] font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Venue Directory & Audits ({restaurants.length})
            </button>
          </div>

          {ownerConfirmed && activeTab === 'owner-reservations' && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-400">Owner:</span>
              <span className="font-semibold text-white">{ownerNameInput}</span>
              <span className="text-neutral-600">·</span>
              <button
                type="button"
                onClick={() => openRestaurantDetail(ownedRestaurant.id)}
                className="text-[#C7A879] hover:underline flex items-center gap-1"
              >
                <span>Open 3D Floor Plan</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* RESERVATIONS VIEW (Owned Restaurant OR All Platform) */}
        {(activeTab === 'owner-reservations' || activeTab === 'all-reservations') && (
          <div className="space-y-5">
            {/* KPI Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
                <div className="text-[11px] text-neutral-400">Total Bookings</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{ownedStats.total}</div>
              </div>
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
                <div className="text-[11px] text-neutral-400">Confirmed</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">{ownedStats.confirmed}</div>
              </div>
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
                <div className="text-[11px] text-neutral-400">Seated Now</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#C7A879] mt-1">{ownedStats.seated}</div>
              </div>
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
                <div className="text-[11px] text-neutral-400">Completed</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-neutral-200 mt-1">{ownedStats.completed}</div>
              </div>
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
                <div className="text-[11px] text-neutral-400">Active Covers</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1 flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  <span>{ownedStats.covers}</span>
                </div>
              </div>
            </div>

            {/* Search & Status Filter Strip */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-neutral-900/60 border border-neutral-800 rounded-xl p-3.5">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <input
                  type="text"
                  value={resvSearchQuery}
                  onChange={e => setResvSearchQuery(e.target.value)}
                  placeholder="Search guest name, booking code or table..."
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-[#C7A879] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                {(['All', 'Confirmed', 'Seated', 'Completed', 'Cancelled'] as const).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setResvStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      resvStatusFilter === st
                        ? 'bg-[#C7A879] text-[#141816] font-bold'
                        : 'text-neutral-400 hover:text-white bg-neutral-950 border border-neutral-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Reservations Table */}
            <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/60">
              {displayedReservations.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <CalendarDays className="h-8 w-8 text-neutral-500 mx-auto" />
                  <div className="text-sm font-semibold text-white">
                    No reservations match this filter
                  </div>
                  <p className="text-xs text-neutral-400 max-w-md mx-auto">
                    Book a table from the 3D Restaurant Floor Plan to see live reservations appear immediately in {ownedRestaurant?.name}'s owner ledger.
                  </p>
                  <button
                    type="button"
                    onClick={() => openRestaurantDetail(ownedRestaurant.id)}
                    className="mt-2 px-4 py-2 rounded-lg bg-[#C7A879] text-[#141816] text-xs font-bold"
                  >
                    Open {ownedRestaurant?.name} 3D Booking
                  </button>
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-800 bg-neutral-950/60 text-[11px] uppercase tracking-wider text-neutral-400">
                    <tr>
                      <th className="p-3.5">Booking Code</th>
                      <th className="p-3.5">Restaurant</th>
                      <th className="p-3.5">Guest Details</th>
                      <th className="p-3.5">Date & Time</th>
                      <th className="p-3.5">Party & Table</th>
                      <th className="p-3.5">Notes</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Owner Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {displayedReservations.map(resv => {
                      const statusStyle =
                        resv.status === 'Confirmed'
                          ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
                          : resv.status === 'Seated'
                          ? 'text-[#DFCAA7] bg-[#C7A879]/15 border-[#C7A879]/40'
                          : resv.status === 'Completed'
                          ? 'text-neutral-300 bg-neutral-800 border-neutral-700'
                          : 'text-rose-300 bg-rose-500/10 border-rose-500/30';

                      return (
                        <tr key={resv.id} className="hover:bg-neutral-800/30 transition-colors">
                          <td className="p-3.5 font-mono tabular-nums font-bold text-[#C7A879]">
                            {resv.bookingCode}
                          </td>
                          <td className="p-3.5 font-medium text-white">
                            {resv.restaurantName}
                          </td>
                          <td className="p-3.5">
                            <div className="font-semibold text-white">{resv.customerName}</div>
                            <div className="text-[11px] text-neutral-400 font-mono tabular-nums">{resv.customerPhone}</div>
                          </td>
                          <td className="p-3.5">
                            <div className="text-white font-mono tabular-nums">{resv.date}</div>
                            <div className="text-[11px] text-neutral-400">{resv.timeSlot}</div>
                          </td>
                          <td className="p-3.5">
                            <div className="font-mono tabular-nums text-white font-semibold">
                              {resv.guestCount} Guests · Table {resv.tableNumber || 'Auto'}
                            </div>
                            <div className="text-[11px] text-neutral-400">{resv.seatingPreference}</div>
                          </td>
                          <td className="p-3.5 text-neutral-400 max-w-[200px] truncate" title={resv.specialRequests}>
                            {resv.specialRequests || '—'}
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${statusStyle}`}>
                              {resv.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {resv.status === 'Confirmed' && (
                                <button
                                  type="button"
                                  onClick={() => updateReservationStatus(resv.id, 'Seated')}
                                  className="px-2.5 py-1 rounded bg-[#C7A879]/20 text-[#DFCAA7] hover:bg-[#C7A879]/30 text-[10px] font-semibold flex items-center gap-1"
                                >
                                  <UserCheck className="h-3 w-3" />
                                  <span>Seat</span>
                                </button>
                              )}
                              {(resv.status === 'Confirmed' || resv.status === 'Seated') && (
                                <button
                                  type="button"
                                  onClick={() => updateReservationStatus(resv.id, 'Completed')}
                                  className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-[10px] font-semibold flex items-center gap-1"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>Complete</span>
                                </button>
                              )}
                              {resv.status === 'Confirmed' && (
                                <button
                                  type="button"
                                  onClick={() => cancelReservation(resv.id, 'Cancelled by hotel owner desk')}
                                  className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-[10px] font-semibold"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* PLATFORM CANDIDATE LISTINGS & VERIFICATION */}
        {activeTab === 'listings' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <button
                onClick={() => setStatusFilter('Verified')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  statusFilter === 'Verified' ? 'border-emerald-500 bg-emerald-950/20' : 'border-neutral-800 bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Verified Outlets</span>
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">{countVerified}</div>
              </button>

              <button
                onClick={() => setStatusFilter('Pending Review')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  statusFilter === 'Pending Review' ? 'border-amber-500 bg-amber-950/20' : 'border-neutral-800 bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Pending Review</span>
                  <Clock className="h-4 w-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">{countPending}</div>
              </button>

              <button
                onClick={() => setStatusFilter('Unverified')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  statusFilter === 'Unverified' ? 'border-blue-500 bg-blue-950/20' : 'border-neutral-800 bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Unverified</span>
                  <AlertTriangle className="h-4 w-4 text-blue-400" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-blue-400 mt-1">{countUnverified}</div>
              </button>

              <button
                onClick={() => setStatusFilter('Suspended')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  statusFilter === 'Suspended' ? 'border-red-500 bg-red-950/20' : 'border-neutral-800 bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Suspended</span>
                  <Ban className="h-4 w-4 text-red-400" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-red-400 mt-1">{countSuspended}</div>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-neutral-900/60 border border-neutral-800 rounded-xl p-3.5">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search by restaurant name, area or cuisine..."
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto text-xs">
                <span className="text-neutral-400">Status:</span>
                {(['All', 'Verified', 'Pending Review', 'Unverified', 'Suspended'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      statusFilter === st ? 'bg-neutral-800 text-white font-bold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/60">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-800 bg-neutral-950/60 text-[11px] uppercase tracking-wider text-neutral-400">
                  <tr>
                    <th className="p-3.5">#</th>
                    <th className="p-3.5">Restaurant Details</th>
                    <th className="p-3.5">Area & Distance</th>
                    <th className="p-3.5">Cost / Person</th>
                    <th className="p-3.5">Verification</th>
                    <th className="p-3.5">Bookings</th>
                    <th className="p-3.5 text-right">Workflow Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {filteredListings.map((r, idx) => {
                    let badgeClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
                    if (r.verificationStatus === 'Pending Review') badgeClass = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
                    if (r.verificationStatus === 'Unverified') badgeClass = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
                    if (r.verificationStatus === 'Suspended') badgeClass = 'bg-red-500/10 text-red-400 border-red-500/30';

                    const venueBookingCount = reservations.filter(resv => resv.restaurantId === r.id).length;

                    return (
                      <tr key={r.id} className="hover:bg-neutral-800/30 transition-colors">
                        <td className="p-3.5 font-mono text-neutral-500">{idx + 1}</td>
                        <td className="p-3.5">
                          <div className="font-semibold text-white flex items-center gap-2">
                            <span>{r.name}</span>
                            <span className="text-[10px] text-neutral-400 font-normal">({r.experienceCategory})</span>
                          </div>
                          <div className="text-[11px] text-neutral-400 line-clamp-1 max-w-sm mt-0.5">
                            {r.cuisines.join(', ')} · Sig: {r.signatureDish}
                          </div>
                        </td>
                        <td className="p-3.5 text-neutral-300">
                          <div>{r.area}</div>
                          <div className="text-[10px] text-neutral-500 font-mono tabular-nums">{r.distanceKm} km</div>
                        </td>
                        <td className="p-3.5 font-bold text-white font-mono tabular-nums">₹{r.avgCostPerPerson}</td>
                        <td className="p-3.5">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${badgeClass}`}>
                            {r.verificationStatus}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono tabular-nums text-[#C7A879] font-semibold">
                          {venueBookingCount}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setPartnerRestaurantId(r.id);
                                setOwnerRestaurantChoice(r.id);
                                setOwnerConfirmed(true);
                                setActiveTab('owner-reservations');
                              }}
                              className="px-2 py-1 rounded bg-[#C7A879]/20 text-[#DFCAA7] hover:bg-[#C7A879]/30 text-[10px] font-medium"
                            >
                              Reservations
                            </button>
                            {r.verificationStatus !== 'Verified' && (
                              <button
                                onClick={() => updateRestaurantVerification(r.id, 'Verified')}
                                className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-[10px] font-medium"
                              >
                                Approve
                              </button>
                            )}
                            {r.verificationStatus !== 'Suspended' && (
                              <button
                                onClick={() => updateRestaurantVerification(r.id, 'Suspended')}
                                className="px-2 py-1 rounded bg-red-500/20 text-red-300 hover:bg-red-500/30 text-[10px] font-medium"
                              >
                                Suspend
                              </button>
                            )}
                            <button
                              onClick={() => startEdit(r)}
                              className="p-1 rounded text-neutral-400 hover:text-white"
                              title="Edit Details"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => openRestaurantDetail(r.id)}
                              className="p-1 rounded text-neutral-400 hover:text-amber-400"
                              title="Open 3D Booking View"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Edit Listing Modal */}
        {editingRestaurant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-white">Edit Listing #{editingRestaurant.id}</h4>
                <button onClick={() => setEditingRestaurant(null)} className="text-neutral-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase">Restaurant Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    required
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase">Area / Neighborhood</label>
                  <input
                    type="text"
                    value={editArea}
                    onChange={e => setEditArea(e.target.value)}
                    required
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase">Full Address</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={e => setEditAddress(e.target.value)}
                    required
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase">Avg Cost Per Person (₹)</label>
                  <input
                    type="number"
                    value={editCost}
                    onChange={e => setEditCost(Number(e.target.value))}
                    required
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase">Verification Status</label>
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value as VerificationStatus)}
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  >
                    <option value="Verified">Verified</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Unverified">Unverified</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingRestaurant(null)}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-amber-400 text-neutral-950 font-bold"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
