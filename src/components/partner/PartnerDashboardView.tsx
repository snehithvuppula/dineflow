/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { MenuItem, TableStatus, DiningTable, KitchenStation, ChefUser, WaiterUser } from '../../types/index.ts';
import {
  Building2,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  Users,
  Utensils,
  LayoutGrid,
  TrendingUp,
  Star,
  RefreshCw,
  BellRing,
  ShieldCheck,
  Flame,
  CheckCircle2,
  ChefHat,
  UserCheck,
  Cpu,
  Layers,
  ArrowRight,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { IMAGES } from '../../data/assets.ts';

type DashboardTab = 'overview' | 'stations' | 'waiters' | 'tables' | 'menu' | 'reservations' | 'queue' | 'profile';

export const PartnerDashboardView: React.FC = () => {
  const {
    restaurants,
    partnerRestaurantId,
    setPartnerRestaurantId,
    getRestaurant,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleDishAvailability,
    updateTableStatus,
    addTable,
    reservations,
    updateReservationStatus,
    queueTokens,
    callNextInQueue,
    updateRestaurantDetails,
    // Kitchen & Waiter Operations
    kitchenStations,
    chefs,
    kitchenTasks,
    createKitchenStation,
    updateKitchenStation,
    assignChefToStation,
    waiters,
    orders,
    serviceRequests,
    assignTablesToWaiter,
    createWaiterUser,
    setActiveChefId,
    setActiveWaiterId,
    setCurrentView,
    setCurrentRole,
    semaphoreStats,
    showToast
  } = useDineFlow();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  // Currently managed restaurant
  const restaurant = getRestaurant(partnerRestaurantId) || restaurants[0];

  // Dish modal / form state
  const [showAddDishModal, setShowAddDishModal] = useState(false);
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState(250);
  const [dishCategory, setDishCategory] = useState('Main Course');
  const [dishIsVeg, setDishIsVeg] = useState(true);
  const [dishPrepTime, setDishPrepTime] = useState(15);
  const [dishIsSignature, setDishIsSignature] = useState(false);

  // Table modal state
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState(4);
  const [newTableSection, setNewTableSection] = useState<'Indoor A/C' | 'Outdoor Patio' | 'Rooftop Terrace' | 'Private Dining'>('Indoor A/C');

  // Profile edit state
  const [editTagline, setEditTagline] = useState(restaurant?.tagline || '');
  const [editPhone, setEditPhone] = useState(restaurant?.phoneNumber || '');
  const [editHours, setEditHours] = useState(restaurant?.openingHours || '');

  // Kitchen Station state
  const [showAddStationModal, setShowAddStationModal] = useState(false);
  const [newStationName, setNewStationName] = useState('');
  const [newStationCategory, setNewStationCategory] = useState('Rice & Biryani');
  const [newStationCapacity, setNewStationCapacity] = useState(10);
  const [editingStationId, setEditingStationId] = useState<string | null>(null);
  const [editingStationName, setEditingStationName] = useState('');

  // Waiter Management state
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [targetWaiterId, setTargetWaiterId] = useState<string | null>(null);
  const [selectedTableNumbers, setSelectedTableNumbers] = useState<string[]>([]);
  const [showAddWaiterModal, setShowAddWaiterModal] = useState(false);
  const [newWaiterName, setNewWaiterName] = useState('');
  const [newWaiterEmail, setNewWaiterEmail] = useState('');
  const [newWaiterPhone, setNewWaiterPhone] = useState('');

  if (!restaurant) return null;

  // Operational Stats
  const relevantReservations = reservations.filter(r => r.restaurantId === restaurant.id);
  const relevantQueue = queueTokens.filter(q => q.restaurantId === restaurant.id && (q.status === 'Waiting' || q.status === 'Called'));
  const occupiedCount = restaurant.tables.filter(t => t.status === 'Occupied').length;
  const availableCount = restaurant.tables.filter(t => t.status === 'Available').length;
  const cleaningCount = restaurant.tables.filter(t => t.status === 'Cleaning').length;

  const relevantStations = kitchenStations.filter(s => s.restaurantId === restaurant.id);
  const relevantChefs = chefs.filter(c => c.restaurantId === restaurant.id);
  const relevantWaiters = waiters.filter(w => w.restaurantId === restaurant.id);
  const relevantOrders = orders.filter(o => o.restaurantId === restaurant.id);
  const relevantTasks = kitchenTasks.filter(t => t.restaurantId === restaurant.id);

  const handleCreateStation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStationName.trim()) return;
    createKitchenStation({
      restaurantId: restaurant.id,
      name: newStationName.trim(),
      description: newStationCategory,
      assignedChefIds: [],
      isActive: true
    });
    setShowAddStationModal(false);
    setNewStationName('');
  };

  const handleOpenAssignTables = (waiter: WaiterUser) => {
    setTargetWaiterId(waiter.id);
    setSelectedTableNumbers([...waiter.assignedTableNumbers]);
    setShowAssignModal(true);
  };

  const handleSaveTableAssignments = () => {
    if (!targetWaiterId) return;
    assignTablesToWaiter(targetWaiterId, selectedTableNumbers);
    setShowAssignModal(false);
    setTargetWaiterId(null);
  };

  const handleCreateWaiter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWaiterName.trim()) return;
    createWaiterUser({
      name: newWaiterName.trim(),
      email: newWaiterEmail.trim() || `${newWaiterName.toLowerCase().replace(/\s+/g, '')}@sahora.in`,
      restaurantId: restaurant.id,
      assignedTableNumbers: [],
      activeStatus: 'On Duty',
      phone: newWaiterPhone.trim() || '+91 98480 12345'
    });
    setShowAddWaiterModal(false);
    setNewWaiterName('');
    setNewWaiterEmail('');
    setNewWaiterPhone('');
  };

  const handleCreateDish = (e: React.FormEvent) => {
    e.preventDefault();
    addMenuItem(restaurant.id, {
      name: dishName,
      description: dishDesc,
      price: dishPrice,
      category: dishCategory,
      isVeg: dishIsVeg,
      isSignature: dishIsSignature,
      isAvailable: true,
      prepTimeMinutes: dishPrepTime,
      imageUrl: IMAGES.culinary_modern_fusion
    });
    setShowAddDishModal(false);
    setDishName('');
    setDishDesc('');
  };

  const handleCreateTable = (e: React.FormEvent) => {
    e.preventDefault();
    addTable(restaurant.id, {
      tableNumber: newTableNumber || `T-${restaurant.tables.length + 1}`,
      capacity: newTableCapacity,
      section: newTableSection,
      status: 'Available'
    });
    setShowAddTableModal(false);
    setNewTableNumber('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateRestaurantDetails(restaurant.id, {
      tagline: editTagline,
      phoneNumber: editPhone,
      openingHours: editHours
    });
  };

  return (
    <div className="w-full pb-20">
      
      {/* Top Breadcrumb & Partner Bar */}
      <div className="border-b border-neutral-800 bg-neutral-900/60 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-800 border border-neutral-700 text-amber-400">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>Partner Workspace</span>
                <span>/</span>
                <span className="text-white font-medium">{restaurant.name}</span>
              </div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Operations & Table Management Hub
              </h1>
            </div>
          </div>

          {/* Quick Restaurant Switcher for Demo */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-neutral-400 whitespace-nowrap">
              Manage Outlet:
            </label>
            <select
              value={partnerRestaurantId}
              onChange={e => {
                setPartnerRestaurantId(e.target.value);
                const target = getRestaurant(e.target.value);
                if (target) {
                  setEditTagline(target.tagline);
                  setEditPhone(target.phoneNumber || '');
                  setEditHours(target.openingHours);
                }
              }}
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id}>{r.name} ({r.area})</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Demo Credentials Helper Banner */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 py-2.5 px-4 text-xs text-amber-300">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>Demo Partner Session:</strong> Authenticated as <code>partner@{restaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.sahora.in</code>. Password: <code>partner123</code>. Switch restaurants anytime above.
            </span>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-neutral-800 pb-2 mb-6 overflow-x-auto scrollbar-none text-xs font-medium">
          {[
            { id: 'overview' as const, label: 'Overview Metrics', icon: TrendingUp },
            { id: 'stations' as const, label: `Kitchen Stations (${relevantStations.length})`, icon: ChefHat },
            { id: 'waiters' as const, label: `Waitstaff & Coverage (${relevantWaiters.length})`, icon: UserCheck },
            { id: 'tables' as const, label: `Tables (${restaurant.tables.length})`, icon: LayoutGrid },
            { id: 'menu' as const, label: `Menu (${restaurant.menu.length})`, icon: Utensils },
            { id: 'reservations' as const, label: `Bookings (${relevantReservations.length})`, icon: CalendarDays },
            { id: 'queue' as const, label: `Walk-in Queue (${relevantQueue.length})`, icon: Clock },
            { id: 'profile' as const, label: 'Outlet Profile', icon: Building2 }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-neutral-800 text-amber-400 font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* KPI Cards Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Occupied Tables</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1">
                  {occupiedCount} / {restaurant.tables.length}
                </div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  {availableCount} currently free for diners
                </div>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Waiting Parties</span>
                <div className="text-2xl font-bold text-amber-400 font-mono-numbers mt-1">
                  {relevantQueue.length}
                </div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  Est. wait: {restaurant.currentWaitTimeMinutes} mins
                </div>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Today's Bookings</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1">
                  {relevantReservations.length}
                </div>
                <div className="text-[11px] text-emerald-400 mt-1">
                  100% confirmation rate
                </div>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Customer Rating</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1 flex items-center gap-1.5">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span>{restaurant.rating || '4.5'}</span>
                </div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  Across {restaurant.reviewCount} verified reviews
                </div>
              </div>
            </div>

            {/* Quick Actions & Live Queue Call Strip */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-900/40 p-4">
              <div className="text-xs text-neutral-300">
                <strong>Floor Operations Quick Dispatch:</strong> Have an open table? Call the next waiting party in the queue.
              </div>
              <button
                onClick={() => callNextInQueue(restaurant.id)}
                className="px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg flex items-center gap-1.5 whitespace-nowrap"
              >
                <BellRing className="h-4 w-4" />
                <span>Call Next Waitlist Guest</span>
              </button>
            </div>

            {/* Floor Status & Kitchen Prep Glance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tables Glance */}
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Table Floor Matrix</h3>
                  <button onClick={() => setActiveTab('tables')} className="text-xs text-amber-400 hover:underline">
                    Manage Layout
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 pt-2">
                  {restaurant.tables.map(t => {
                    let bg = 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300';
                    if (t.status === 'Occupied') bg = 'bg-red-950/40 border-red-800/60 text-red-300';
                    if (t.status === 'Reserved') bg = 'bg-amber-950/40 border-amber-800/60 text-amber-300';
                    if (t.status === 'Cleaning') bg = 'bg-blue-950/40 border-blue-800/60 text-blue-300';

                    return (
                      <div
                        key={t.id}
                        className={`rounded-lg border p-2 text-center text-xs ${bg}`}
                      >
                        <div className="font-bold font-mono">{t.tableNumber}</div>
                        <div className="text-[10px] opacity-80">{t.capacity}p</div>
                        <div className="text-[9px] uppercase tracking-tighter truncate mt-0.5">{t.status}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Popular Dishes Glance */}
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Popular Kitchen Orders</h3>
                  <button onClick={() => setActiveTab('menu')} className="text-xs text-amber-400 hover:underline">
                    Edit Menu
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  {restaurant.menu.slice(0, 4).map(dish => (
                    <div key={dish.id} className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/50 border border-neutral-800">
                      <div>
                        <div className="font-semibold text-white">{dish.name}</div>
                        <div className="text-[11px] text-neutral-500 font-mono-numbers">~{dish.prepTimeMinutes} mins prep · {dish.category}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-white font-mono-numbers">₹{dish.price}</div>
                        <span className={`text-[10px] ${dish.isAvailable ? 'text-emerald-400' : 'text-red-400'}`}>
                          {dish.isAvailable ? 'Available' : 'Sold Out'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Operational Deep-Dive: Kitchen Operations & Concurrency Semaphores */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              
              {/* Concurrency & Counting Semaphore Engine */}
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                      <Cpu className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Counting Semaphore Table Engine</h3>
                      <p className="text-[11px] text-neutral-400">Mutex critical section & capacity resource control</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setCurrentView('concurrency-lab')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                  >
                    <span>Lab Suite</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {semaphoreStats.map(stat => (
                    <div key={stat.capacityBucket} className="rounded-lg bg-neutral-950 p-2.5 border border-neutral-800/80 text-center">
                      <div className="text-[10px] uppercase font-bold text-neutral-400">{stat.capacityBucket}-Top</div>
                      <div className="text-lg font-bold font-mono text-white mt-0.5">
                        <span className="text-emerald-400">{stat.availablePermits}</span>
                        <span className="text-neutral-500 text-xs">/{stat.totalPermits}</span>
                      </div>
                      <div className="text-[9px] text-neutral-500 mt-0.5">
                        {stat.waitingQueueLength > 0 ? `${stat.waitingQueueLength} queued` : 'Free'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80 text-xs">
                  <span className="text-neutral-400">Engine Synchronization:</span>
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Mutex Protected (FIFO Safe)
                  </span>
                </div>
              </div>

              {/* Smart Kitchen & Waitstaff Hub */}
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                      <ChefHat className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Smart Kitchen & Floor Ops</h3>
                      <p className="text-[11px] text-neutral-400">Real-time task distribution & server dispatch</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setActiveTab('stations')}
                      className="text-xs text-amber-400 hover:text-amber-300 font-medium"
                    >
                      Stations ({relevantStations.length})
                    </button>
                    <span className="text-neutral-600">·</span>
                    <button 
                      onClick={() => setActiveTab('waiters')}
                      className="text-xs text-amber-400 hover:text-amber-300 font-medium"
                    >
                      Waiters ({relevantWaiters.length})
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-lg bg-neutral-950 p-2.5 border border-neutral-800/80">
                    <div className="text-[10px] text-neutral-400 uppercase">Active Orders</div>
                    <div className="text-lg font-bold font-mono text-white mt-0.5">{relevantOrders.filter(o => !o.isPaid).length}</div>
                    <div className="text-[9px] text-neutral-500">Live tables</div>
                  </div>
                  <div className="rounded-lg bg-neutral-950 p-2.5 border border-neutral-800/80">
                    <div className="text-[10px] text-neutral-400 uppercase">Kitchen Tasks</div>
                    <div className="text-lg font-bold font-mono text-amber-400 mt-0.5">{relevantTasks.length}</div>
                    <div className="text-[9px] text-neutral-500">{relevantTasks.filter(t => t.status === 'READY').length} Ready for pickup</div>
                  </div>
                  <div className="rounded-lg bg-neutral-950 p-2.5 border border-neutral-800/80">
                    <div className="text-[10px] text-neutral-400 uppercase">Service Calls</div>
                    <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">{serviceRequests.filter(s => s.restaurantId === restaurant.id && s.status === 'PENDING').length}</div>
                    <div className="text-[9px] text-neutral-500">Pending waiter</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-neutral-800/80">
                  <button
                    onClick={() => {
                      setCurrentRole('chef');
                      setCurrentView('chef-dashboard');
                    }}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ChefHat className="h-3.5 w-3.5" />
                    <span>Launch Chef KDS</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentRole('waiter');
                      setCurrentView('waiter-dashboard');
                    }}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Launch Waiter Floor</span>
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB: KITCHEN STATIONS & CHEF ASSIGNMENTS */}
        {activeTab === 'stations' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ChefHat className="h-5 w-5 text-amber-400" />
                  <span>Kitchen Stations & Chef Assignments</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Configure custom preparation stations (Biryani, Tandoor, Curries, Bakery, etc.), assign station chefs, and balance live pan load.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddStationModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm shadow-amber-500/20 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Station</span>
                </button>
                <button
                  onClick={() => {
                    setCurrentRole('chef');
                    setCurrentView('chef-dashboard');
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg border border-neutral-700 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 text-amber-400" />
                  <span>Open Chef KDS</span>
                </button>
              </div>
            </div>

            {/* Stations KPI Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Total Stations</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1">{relevantStations.length}</div>
                <div className="text-[11px] text-emerald-400 mt-1">{relevantStations.filter(s => s.isActive).length} Active Now</div>
              </div>
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Staffed Chefs</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1">{relevantChefs.length}</div>
                <div className="text-[11px] text-neutral-400 mt-1">
                  {relevantChefs.filter(c => c.assignedStationId).length} Assigned to stations
                </div>
              </div>
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Active Kitchen Tasks</span>
                <div className="text-2xl font-bold text-amber-400 font-mono-numbers mt-1">
                  {relevantTasks.filter(t => t.status === 'PENDING' || t.status === 'PREPARING').length}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">In prep queue</div>
              </div>
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Ready for Collection</span>
                <div className="text-2xl font-bold text-emerald-400 font-mono-numbers mt-1">
                  {relevantTasks.filter(t => t.status === 'READY').length}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">Awaiting waitstaff pickup</div>
              </div>
            </div>

            {/* Stations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relevantStations.map(station => {
                const assignedChefs = chefs.filter(c => c.assignedStationId === station.id);
                const stationTasks = kitchenTasks.filter(t => t.stationId === station.id);
                const pendingCount = stationTasks.filter(t => t.status === 'PENDING').length;
                const preparingCount = stationTasks.filter(t => t.status === 'PREPARING').length;
                const readyCount = stationTasks.filter(t => t.status === 'READY').length;

                return (
                  <div 
                    key={station.id} 
                    className={`rounded-2xl border p-5 transition-all ${
                      station.isActive 
                        ? 'border-neutral-800 bg-neutral-900/70 hover:border-neutral-700' 
                        : 'border-neutral-900 bg-neutral-950/60 opacity-60'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          {editingStationId === station.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingStationName}
                                onChange={e => setEditingStationName(e.target.value)}
                                className="px-2 py-1 text-sm bg-neutral-950 border border-neutral-700 rounded text-white"
                                autoFocus
                              />
                              <button
                                onClick={() => {
                                  if (editingStationName.trim()) {
                                    updateKitchenStation(station.id, { name: editingStationName.trim() });
                                  }
                                  setEditingStationId(null);
                                }}
                                className="p-1 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <h4 className="text-base font-bold text-white flex items-center gap-1.5">
                              <span>{station.name}</span>
                              <button
                                onClick={() => {
                                  setEditingStationId(station.id);
                                  setEditingStationName(station.name);
                                }}
                                className="text-neutral-500 hover:text-neutral-300"
                              >
                                <Edit className="h-3 w-3" />
                              </button>
                            </h4>
                          )}
                        </div>
                        <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-300">
                          {station.description}
                        </span>
                      </div>

                      {/* Active Status Toggle */}
                      <button
                        onClick={() => updateKitchenStation(station.id, { isActive: !station.isActive })}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border transition-colors ${
                          station.isActive
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                        }`}
                      >
                        {station.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </div>

                    {/* Assigned Chef Selector */}
                    <div className="mt-4 pt-3 border-t border-neutral-800/80">
                      <label className="text-[11px] uppercase tracking-wider text-neutral-400 block mb-1.5">
                        Assigned Chef / Station Lead:
                      </label>
                      <select
                        value={assignedChefs[0]?.id || ''}
                        onChange={e => {
                          const chefId = e.target.value;
                          if (chefId) {
                            assignChefToStation(chefId, station.id);
                          } else if (assignedChefs[0]) {
                            assignChefToStation(assignedChefs[0].id, null);
                          }
                        }}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="">(Unassigned - Open Pool)</option>
                        {relevantChefs.map(chef => (
                          <option key={chef.id} value={chef.id}>
                            {chef.name} ({chef.email})
                          </option>
                        ))}
                      </select>
                      {assignedChefs.length > 0 && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-amber-300/80">
                          <ChefHat className="h-3 w-3 text-amber-400" />
                          <span>{assignedChefs[0].name} on duty</span>
                        </div>
                      )}
                    </div>

                    {/* Live Workload Metrics */}
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-400">Current Workload:</span>
                        <span className="font-mono-numbers text-white font-bold">
                          {stationTasks.length} tasks
                        </span>
                      </div>

                      {/* Workload breakdown chips */}
                      <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                        <div className="rounded bg-neutral-950 p-1.5 border border-neutral-800">
                          <span className="text-neutral-400 block">Pending</span>
                          <span className="font-bold text-amber-400 font-mono-numbers">{pendingCount}</span>
                        </div>
                        <div className="rounded bg-neutral-950 p-1.5 border border-neutral-800">
                          <span className="text-neutral-400 block">Preparing</span>
                          <span className="font-bold text-orange-400 font-mono-numbers">{preparingCount}</span>
                        </div>
                        <div className="rounded bg-neutral-950 p-1.5 border border-neutral-800">
                          <span className="text-neutral-400 block">Ready</span>
                          <span className="font-bold text-emerald-400 font-mono-numbers">{readyCount}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action: Open in Chef KDS */}
                    <div className="mt-4 pt-3 border-t border-neutral-800/80">
                      <button
                        onClick={() => {
                          if (assignedChefs[0]) {
                            setActiveChefId(assignedChefs[0].id);
                          }
                          setCurrentRole('chef');
                          setCurrentView('chef-dashboard');
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 hover:text-white flex items-center justify-center gap-2 transition-colors"
                      >
                        <ChefHat className="h-3.5 w-3.5 text-amber-400" />
                        <span>Launch Station KDS Screen</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: WAITSTAFF ROSTER & TABLE COVERAGE */}
        {activeTab === 'waiters' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-amber-400" />
                  <span>Waitstaff Roster & Table Coverage</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Assign dining tables to servers, balance table occupancy, and monitor real-time diner calls.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddWaiterModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm shadow-amber-500/20 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Waitstaff</span>
                </button>
                <button
                  onClick={() => {
                    setCurrentRole('waiter');
                    setCurrentView('waiter-dashboard');
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg border border-neutral-700 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 text-amber-400" />
                  <span>Open Floor Ops</span>
                </button>
              </div>
            </div>

            {/* Waiters KPI Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Total Servers</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1">{relevantWaiters.length}</div>
                <div className="text-[11px] text-emerald-400 mt-1">{relevantWaiters.filter(w => w.activeStatus === 'On Duty').length} On Shift</div>
              </div>
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Covered Tables</span>
                <div className="text-2xl font-bold text-white font-mono-numbers mt-1">
                  {new Set(relevantWaiters.flatMap(w => w.assignedTableNumbers)).size} / {restaurant.tables.length}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">Assigned to floor staff</div>
              </div>
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Active Table Orders</span>
                <div className="text-2xl font-bold text-amber-400 font-mono-numbers mt-1">
                  {relevantOrders.filter(o => !o.isPaid).length}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">Currently dining</div>
              </div>
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Pending Guest Calls</span>
                <div className="text-2xl font-bold text-rose-400 font-mono-numbers mt-1">
                  {serviceRequests.filter(s => s.restaurantId === restaurant.id && s.status === 'PENDING').length}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">Water, cutlery, or bill</div>
              </div>
            </div>

            {/* Waitstaff Roster Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relevantWaiters.map(waiter => {
                const assignedTables = restaurant.tables.filter(t => waiter.assignedTableNumbers.includes(t.tableNumber));
                const occupiedTablesCount = assignedTables.filter(t => t.status === 'Occupied').length;
                const activeOrdersCount = relevantOrders.filter(o => waiter.assignedTableNumbers.includes(o.tableNumber) && !o.isPaid).length;
                const pendingWaiterRequests = serviceRequests.filter(s => 
                  s.restaurantId === restaurant.id && 
                  waiter.assignedTableNumbers.includes(s.tableNumber) && 
                  s.status === 'PENDING'
                ).length;

                return (
                  <div 
                    key={waiter.id}
                    className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-4 hover:border-neutral-700 transition-colors"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
                          {waiter.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{waiter.name}</h4>
                          <span className="text-[11px] text-neutral-400 block">{waiter.email}</span>
                          <span className="text-[10px] text-neutral-500 font-mono-numbers">{waiter.phone}</span>
                        </div>
                      </div>

                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${
                        waiter.activeStatus === 'On Duty'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                      }`}>
                        {waiter.activeStatus}
                      </span>
                    </div>

                    {/* Assigned Tables */}
                    <div className="space-y-1.5 pt-2 border-t border-neutral-800/80">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-400 font-medium">Assigned Tables ({waiter.assignedTableNumbers.length}):</span>
                        <button
                          onClick={() => handleOpenAssignTables(waiter)}
                          className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold"
                        >
                          Modify Coverage
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 rounded-xl bg-neutral-950 border border-neutral-800/80">
                        {waiter.assignedTableNumbers.length === 0 ? (
                          <span className="text-[11px] text-neutral-500 italic p-1">No tables assigned yet</span>
                        ) : (
                          waiter.assignedTableNumbers.map(tNum => {
                            const tableObj = restaurant.tables.find(t => t.tableNumber === tNum);
                            const isOccupied = tableObj?.status === 'Occupied';
                            return (
                              <span
                                key={tNum}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                                  isOccupied
                                    ? 'bg-red-500/20 border-red-500/40 text-red-300'
                                    : 'bg-neutral-800 border-neutral-700 text-neutral-200'
                                }`}
                              >
                                {tNum} {tableObj ? `(${tableObj.capacity}p)` : ''}
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Server Workload Matrix */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-lg bg-neutral-950 p-2 border border-neutral-800">
                        <span className="text-[10px] text-neutral-400 uppercase">Occupied</span>
                        <div className="font-bold text-white font-mono-numbers mt-0.5">
                          {occupiedTablesCount} / {waiter.assignedTableNumbers.length}
                        </div>
                      </div>
                      <div className="rounded-lg bg-neutral-950 p-2 border border-neutral-800">
                        <span className="text-[10px] text-neutral-400 uppercase">Orders</span>
                        <div className="font-bold text-amber-400 font-mono-numbers mt-0.5">
                          {activeOrdersCount}
                        </div>
                      </div>
                      <div className="rounded-lg bg-neutral-950 p-2 border border-neutral-800">
                        <span className="text-[10px] text-neutral-400 uppercase">Calls</span>
                        <div className={`font-bold font-mono-numbers mt-0.5 ${pendingWaiterRequests > 0 ? 'text-rose-400' : 'text-neutral-400'}`}>
                          {pendingWaiterRequests}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 border-t border-neutral-800/80 flex items-center gap-2">
                      <button
                        onClick={() => handleOpenAssignTables(waiter)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-neutral-300 hover:text-white transition-colors"
                      >
                        Assign Tables
                      </button>
                      <button
                        onClick={() => {
                          setActiveWaiterId(waiter.id);
                          setCurrentRole('waiter');
                          setCurrentView('waiter-dashboard');
                        }}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <UserCheck className="h-3 w-3" />
                        <span>Launch Floor</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: TABLE MANAGEMENT */}
        {activeTab === 'tables' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  Floor Layout & Occupancy Status
                </h3>
                <p className="text-xs text-neutral-400">
                  Update table availability, mark tables as cleaning or occupied
                </p>
              </div>

              <button
                onClick={() => setShowAddTableModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg"
              >
                <Plus className="h-4 w-4" />
                <span>Add Table</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {restaurant.tables.map(table => {
                const statuses: TableStatus[] = ['Available', 'Occupied', 'Reserved', 'Cleaning'];
                return (
                  <div
                    key={table.id}
                    className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold font-mono text-white">{table.tableNumber}</span>
                        <div className="text-[11px] text-neutral-400">{table.section} · {table.capacity} Guests</div>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        table.status === 'Available' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' :
                        table.status === 'Occupied' ? 'bg-red-500/10 text-red-300 border border-red-500/30' :
                        table.status === 'Reserved' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30' :
                        'bg-blue-500/10 text-blue-300 border border-blue-500/30'
                      }`}>
                        {table.status}
                      </span>
                    </div>

                    {/* Change Status Buttons */}
                    <div className="pt-2 border-t border-neutral-800">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-wider block mb-1">
                        Change Status
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {statuses.map(st => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateTableStatus(restaurant.id, table.id, st)}
                            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors ${
                              table.status === st
                                ? 'bg-neutral-800 text-white border border-neutral-700'
                                : 'bg-neutral-950 text-neutral-400 hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Table Modal */}
            {showAddTableModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-white">Add New Dining Table</h4>
                    <button onClick={() => setShowAddTableModal(false)} className="text-neutral-400 hover:text-white">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateTable} className="space-y-3 text-xs">
                    <div>
                      <label className="text-[11px] text-neutral-400 uppercase">Table Label</label>
                      <input
                        type="text"
                        value={newTableNumber}
                        onChange={e => setNewTableNumber(e.target.value)}
                        placeholder="e.g. T-09 or VIP-01"
                        required
                        className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-neutral-400 uppercase">Seating Capacity</label>
                      <select
                        value={newTableCapacity}
                        onChange={e => setNewTableCapacity(Number(e.target.value))}
                        className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                      >
                        {[2, 4, 6, 8, 10, 12].map(cap => (
                          <option key={cap} value={cap}>{cap} Persons</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-neutral-400 uppercase">Dining Section</label>
                      <select
                        value={newTableSection}
                        onChange={e => setNewTableSection(e.target.value as any)}
                        className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                      >
                        <option value="Indoor A/C">Indoor A/C</option>
                        <option value="Outdoor Patio">Outdoor Patio</option>
                        <option value="Rooftop Terrace">Rooftop Terrace</option>
                        <option value="Private Dining">Private Dining</option>
                      </select>
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddTableModal(false)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-amber-400 text-neutral-950 font-bold"
                      >
                        Save Table
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MENU MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  Menu Items & Dish Pricing
                </h3>
                <p className="text-xs text-neutral-400">
                  Update prices, toggle instant availability, or add signature specials
                </p>
              </div>

              <button
                onClick={() => setShowAddDishModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg"
              >
                <Plus className="h-4 w-4" />
                <span>Add Dish</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/60">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-800 bg-neutral-950/60 text-[11px] uppercase tracking-wider text-neutral-400">
                  <tr>
                    <th className="p-3.5">Dish Name & Description</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Price (₹)</th>
                    <th className="p-3.5">Prep Time</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {restaurant.menu.map(dish => (
                    <tr key={dish.id} className="hover:bg-neutral-800/30 transition-colors">
                      <td className="p-3.5">
                        <div className="font-semibold text-white flex items-center gap-2">
                          <span>{dish.name}</span>
                          {dish.isSignature && (
                            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                              Signature
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-400 line-clamp-1 max-w-sm mt-0.5">
                          {dish.description}
                        </div>
                      </td>

                      <td className="p-3.5 text-neutral-300">
                        {dish.category}
                      </td>

                      <td className="p-3.5 font-bold text-white font-mono-numbers">
                        ₹{dish.price}
                      </td>

                      <td className="p-3.5 text-neutral-400 font-mono-numbers">
                        ~{dish.prepTimeMinutes} mins
                      </td>

                      <td className="p-3.5">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                          dish.isVeg ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {dish.isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <button
                          onClick={() => toggleDishAvailability(restaurant.id, dish.id)}
                          className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                            dish.isAvailable
                              ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                              : 'bg-red-500/15 text-red-300 hover:bg-red-500/25'
                          }`}
                        >
                          {dish.isAvailable ? 'In Stock' : 'Sold Out'}
                        </button>
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => deleteMenuItem(restaurant.id, dish.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-400 rounded transition-colors"
                          title="Delete Dish"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add Dish Modal */}
            {showAddDishModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                <div className="w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-white">Add Menu Item</h4>
                    <button onClick={() => setShowAddDishModal(false)} className="text-neutral-400 hover:text-white">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateDish} className="space-y-3 text-xs">
                    <div>
                      <label className="text-[11px] text-neutral-400 uppercase">Item Name</label>
                      <input
                        type="text"
                        value={dishName}
                        onChange={e => setDishName(e.target.value)}
                        placeholder="e.g. Telangana Gongura Chicken Biryani"
                        required
                        className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-neutral-400 uppercase">Description</label>
                      <textarea
                        value={dishDesc}
                        onChange={e => setDishDesc(e.target.value)}
                        placeholder="Key spices, preparation technique and accompaniment details"
                        rows={2}
                        required
                        className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-neutral-400 uppercase">Price (₹)</label>
                        <input
                          type="number"
                          value={dishPrice}
                          onChange={e => setDishPrice(Number(e.target.value))}
                          min={20}
                          max={3000}
                          required
                          className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white font-mono-numbers"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-neutral-400 uppercase">Prep Time (mins)</label>
                        <input
                          type="number"
                          value={dishPrepTime}
                          onChange={e => setDishPrepTime(Number(e.target.value))}
                          min={3}
                          max={90}
                          required
                          className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white font-mono-numbers"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-neutral-400 uppercase">Category</label>
                        <select
                          value={dishCategory}
                          onChange={e => setDishCategory(e.target.value)}
                          className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                        >
                          <option value="Biryani">Biryani</option>
                          <option value="Main Course">Main Course</option>
                          <option value="Starters">Starters</option>
                          <option value="Breads & Rice">Breads & Rice</option>
                          <option value="Desserts">Desserts</option>
                          <option value="Beverages">Beverages</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
                        <input
                          type="checkbox"
                          checked={dishIsVeg}
                          onChange={e => setDishIsVeg(e.target.checked)}
                          className="accent-amber-500 h-4 w-4"
                        />
                        <span>Vegetarian Dish</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
                        <input
                          type="checkbox"
                          checked={dishIsSignature}
                          onChange={e => setDishIsSignature(e.target.checked)}
                          className="accent-amber-500 h-4 w-4"
                        />
                        <span>Signature Dish</span>
                      </label>
                    </div>

                    <div className="pt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddDishModal(false)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-amber-400 text-neutral-950 font-bold"
                      >
                        Add to Menu
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: RESERVATIONS MANAGEMENT */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">
              Customer Table Reservations ({relevantReservations.length})
            </h3>

            {relevantReservations.length === 0 ? (
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-8 text-center text-xs text-neutral-400">
                No bookings placed for {restaurant.name} yet.
              </div>
            ) : (
              <div className="divide-y divide-neutral-800 rounded-xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
                {relevantReservations.map(res => (
                  <div key={res.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{res.customerName}</span>
                        <span className="font-mono text-amber-400 bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
                          {res.bookingCode}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          res.status === 'Confirmed'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : res.status === 'Seated'
                            ? 'bg-amber-500/10 text-amber-300'
                            : res.status === 'Cancelled'
                            ? 'bg-rose-500/10 text-rose-400'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}>
                          {res.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-neutral-400 mt-1 text-[11px]">
                        <span>{res.date} at {res.timeSlot}</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.guestCount} Guests ({res.seatingPreference})</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.customerPhone}</span>
                      </div>

                      {res.specialRequests && (
                        <div className="text-[11px] text-amber-300/80 mt-1">
                          Special request: "{res.specialRequests}"
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {res.status === 'Confirmed' && (
                        <button
                          onClick={() => updateReservationStatus(res.id, 'Seated')}
                          className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 rounded-lg font-medium"
                        >
                          Seat Guests
                        </button>
                      )}
                      {res.status === 'Seated' && (
                        <button
                          onClick={() => updateReservationStatus(res.id, 'Completed')}
                          className="px-3 py-1.5 bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30 rounded-lg font-medium"
                        >
                          Complete
                        </button>
                      )}
                      {(res.status === 'Confirmed' || res.status === 'Seated') && (
                        <button
                          onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                          className="px-3 py-1.5 bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 rounded-lg font-medium"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: WALK-IN QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  Live Walk-in Waiting List ({relevantQueue.length})
                </h3>
                <p className="text-xs text-neutral-400">
                  Virtual queue management for guests waiting at the door
                </p>
              </div>

              <button
                onClick={() => callNextInQueue(restaurant.id)}
                className="px-3 py-1.5 bg-amber-400 text-neutral-950 font-bold rounded-lg text-xs flex items-center gap-1.5"
              >
                <BellRing className="h-4 w-4" />
                <span>Call Next</span>
              </button>
            </div>

            {relevantQueue.length === 0 ? (
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-8 text-center text-xs text-neutral-400">
                Queue is clear. No walk-in guests waiting currently.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {relevantQueue.map(token => (
                  <div key={token.id} className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-mono font-bold text-amber-400">{token.tokenNumber}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-800 text-neutral-300">
                        {token.status}
                      </span>
                    </div>

                    <div>
                      <div className="font-semibold text-white">{token.customerName}</div>
                      <div className="text-[11px] text-neutral-400">Party of {token.guestCount} · {token.customerPhone}</div>
                    </div>

                    <button
                      onClick={() => showToast(`Table assigned to ${token.customerName} (${token.tokenNumber})`, 'success')}
                      className="w-full py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg font-medium"
                    >
                      Assign Table & Seat
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: RESTAURANT PROFILE EDIT */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
            <h3 className="text-base font-bold text-white">
              Edit Restaurant Public Details
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold">Tagline / Concept Description</label>
                <input
                  type="text"
                  value={editTagline}
                  onChange={e => setEditTagline(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold">Contact Phone</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white font-mono-numbers"
                />
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold">Opening Hours</label>
                <input
                  type="text"
                  value={editHours}
                  onChange={e => setEditHours(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2 bg-amber-400 text-neutral-950 font-bold rounded-lg hover:bg-amber-300 transition-colors"
              >
                Save Changes
              </button>
            </form>
          </div>
        )}

        {/* MODAL 1: CREATE KITCHEN STATION */}
        {showAddStationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ChefHat className="h-5 w-5 text-amber-400" />
                  <span>Configure Kitchen Station</span>
                </h3>
                <button
                  onClick={() => setShowAddStationModal(false)}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateStation} className="space-y-4 text-xs">
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">
                    Station Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rice & Biryani Station"
                    value={newStationName}
                    onChange={e => setNewStationName(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">
                    Station Category
                  </label>
                  <select
                    value={newStationCategory}
                    onChange={e => setNewStationCategory(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Rice & Biryani">Rice & Biryani</option>
                    <option value="Roti & Bread">Roti & Bread Station</option>
                    <option value="Curry Station">Curry & Gravy Station</option>
                    <option value="Tandoor Station">Tandoor & Charcoal Grill</option>
                    <option value="Starters Station">Starters & Appetizers</option>
                    <option value="Beverages Station">Beverages & Mocktails</option>
                    <option value="Dessert Station">Desserts & Sweets</option>
                    <option value="Continental Station">Continental & Pasta</option>
                    <option value="Chinese Station">Chinese & Wok Station</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">
                    Max Concurrent Pan / Item Capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newStationCapacity}
                    onChange={e => setNewStationCapacity(Number(e.target.value))}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500 focus:outline-none font-mono-numbers"
                  />
                  <p className="text-[10px] text-neutral-500 mt-1">Number of dishes that can be actively cooked simultaneously at this station</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setShowAddStationModal(false)}
                    className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300"
                  >
                    Create Station
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: ASSIGN TABLES TO WAITER */}
        {showAssignModal && targetWaiterId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-amber-400" />
                    <span>Assign Tables to Waitstaff</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Managing table coverage for: <span className="text-white font-semibold">{waiters.find(w => w.id === targetWaiterId)?.name}</span>
                  </p>
                </div>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Select Buttons */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-neutral-400">
                  {selectedTableNumbers.length} / {restaurant.tables.length} tables selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTableNumbers(restaurant.tables.map(t => t.tableNumber))}
                    className="text-amber-400 hover:underline"
                  >
                    Select All
                  </button>
                  <span className="text-neutral-600">·</span>
                  <button
                    type="button"
                    onClick={() => setSelectedTableNumbers([])}
                    className="text-neutral-400 hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Table Checkbox Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-60 overflow-y-auto p-1 scrollbar-none">
                {restaurant.tables.map(table => {
                  const isChecked = selectedTableNumbers.includes(table.tableNumber);
                  const isOccupied = table.status === 'Occupied';
                  return (
                    <button
                      key={table.id}
                      type="button"
                      onClick={() => {
                        if (isChecked) {
                          setSelectedTableNumbers(selectedTableNumbers.filter(t => t !== table.tableNumber));
                        } else {
                          setSelectedTableNumbers([...selectedTableNumbers, table.tableNumber]);
                        }
                      }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isChecked
                          ? 'border-amber-500 bg-amber-500/15 text-white shadow-xs ring-1 ring-amber-500/30'
                          : 'border-neutral-800 bg-neutral-950/70 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-bold text-sm text-white">{table.tableNumber}</span>
                        <div className={`h-3 w-3 rounded-full border flex items-center justify-center ${
                          isChecked ? 'border-amber-400 bg-amber-400 text-neutral-950' : 'border-neutral-600'
                        }`}>
                          {isChecked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </div>
                      </div>
                      <div className="text-[10px] text-neutral-400">{table.capacity} Persons</div>
                      <div className={`text-[9px] font-semibold mt-1 uppercase ${
                        isOccupied ? 'text-red-400' : 'text-emerald-400'
                      }`}>
                        {table.status}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTableAssignments}
                  className="px-5 py-2 rounded-lg bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300 text-xs shadow-sm shadow-amber-500/20"
                >
                  Save Table Assignments
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 3: ADD NEW WAITER */}
        {showAddWaiterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-amber-400" />
                  <span>Add Waitstaff Account</span>
                </h3>
                <button
                  onClick={() => setShowAddWaiterModal(false)}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateWaiter} className="space-y-4 text-xs">
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">
                    Staff Member Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={newWaiterName}
                    onChange={e => setNewWaiterName(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">
                    Staff Email / Login ID
                  </label>
                  <input
                    type="email"
                    placeholder="waiter.ramesh@sahora.in"
                    value={newWaiterEmail}
                    onChange={e => setNewWaiterEmail(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98480 12345"
                    value={newWaiterPhone}
                    onChange={e => setNewWaiterPhone(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500 focus:outline-none font-mono-numbers"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setShowAddWaiterModal(false)}
                    className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300"
                  >
                    Add Waitstaff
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
