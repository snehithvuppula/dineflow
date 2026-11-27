/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Restaurant,
  MenuItem,
  DiningTable,
  Reservation,
  QueueToken,
  VerificationStatus,
  TableStatus,
  KitchenStation,
  ChefUser,
  WaiterUser,
  RestaurantOrder,
  KitchenTask,
  KitchenTaskStatus,
  ServiceRequest,
  ServiceRequestStatus,
  ServiceRequestType,
  CountingSemaphoreStats,
  ConcurrencyTestStep
} from '../types/index.ts';
import { SEED_RESTAURANTS } from '../data/seedRestaurants.ts';
import {
  SEED_KITCHEN_STATIONS,
  SEED_CHEFS,
  SEED_WAITERS,
  SEED_ORDERS,
  SEED_KITCHEN_TASKS,
  SEED_SERVICE_REQUESTS
} from '../data/seedKitchenOperations.ts';
import {
  TableAllocationEngine,
  OrderDistributionEngine,
  AsyncMutex,
  runDineFlowTestSuite
} from '../services/concurrencyEngine.ts';

export type AppView = 
  | 'home' 
  | 'explore' 
  | 'moodbite' 
  | 'budget' 
  | 'restaurant-detail' 
  | 'reservations' 
  | 'customer-profile' 
  | 'partner-dashboard' 
  | 'chef-dashboard'
  | 'waiter-dashboard'
  | 'concurrency-lab'
  | 'admin-dashboard';

export type UserRole = 'customer' | 'chef' | 'waiter' | 'manager' | 'admin';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface DineFlowContextType {
  // Navigation & View
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  selectedRestaurantId: string | null;
  openRestaurantDetail: (restaurantId: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;

  // Active Role and Persona
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeChefId: string;
  setActiveChefId: (chefId: string) => void;
  activeWaiterId: string;
  setActiveWaiterId: (waiterId: string) => void;

  // Data
  restaurants: Restaurant[];
  getRestaurant: (id: string) => Restaurant | undefined;
  
  // Favorites
  favoriteRestaurantIds: string[];
  toggleFavoriteRestaurant: (id: string) => void;
  isRestaurantFavorite: (id: string) => boolean;

  // Customer Reservations & Queue
  reservations: Reservation[];
  createReservation: (booking: Omit<Reservation, 'id' | 'bookingCode' | 'createdAt' | 'status'>) => Reservation;
  cancelReservation: (id: string, reason?: string) => void;
  updateReservationStatus: (id: string, status: Reservation['status']) => void;
  
  queueTokens: QueueToken[];
  joinWaitlist: (token: Omit<QueueToken, 'id' | 'tokenNumber' | 'joinedAt' | 'status' | 'positionInQueue'>) => QueueToken;
  leaveWaitlist: (id: string) => void;

  // Partner Workspace
  partnerRestaurantId: string;
  setPartnerRestaurantId: (id: string) => void;
  addMenuItem: (restaurantId: string, item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (restaurantId: string, itemId: string, itemUpdates: Partial<MenuItem>) => void;
  deleteMenuItem: (restaurantId: string, itemId: string) => void;
  toggleDishAvailability: (restaurantId: string, itemId: string) => void;
  updateTableStatus: (restaurantId: string, tableId: string, newStatus: TableStatus) => void;
  addTable: (restaurantId: string, table: Omit<DiningTable, 'id'>) => void;
  callNextInQueue: (restaurantId: string) => void;

  // Kitchen Operations (Chef & Stations)
  kitchenStations: KitchenStation[];
  chefs: ChefUser[];
  kitchenTasks: KitchenTask[];
  createKitchenStation: (station: Omit<KitchenStation, 'id'>) => void;
  updateKitchenStation: (stationId: string, updates: Partial<KitchenStation>) => void;
  assignChefToStation: (chefId: string, stationId: string | null) => void;
  acceptKitchenTask: (taskId: string, chefId: string) => Promise<boolean>;
  startPreparingKitchenTask: (taskId: string) => void;
  markKitchenTaskReady: (taskId: string) => void;
  reportKitchenTaskDelay: (taskId: string, reason: string) => void;
  reportKitchenItemUnavailable: (taskId: string, reason: string) => void;

  // Floor Operations (Waiter & Orders)
  waiters: WaiterUser[];
  orders: RestaurantOrder[];
  serviceRequests: ServiceRequest[];
  assignTablesToWaiter: (waiterId: string, tableNumbers: string[]) => void;
  createWaiterUser: (waiter: Omit<WaiterUser, 'id'>) => void;
  placeOrder: (
    restaurantId: string,
    tableNumber: string,
    customerName: string,
    partySize: number,
    items: Array<{ menuItemId: string; name: string; price: number; quantity: number; isVeg: boolean; customizations?: string }>,
    servingPreference?: 'Serve All Together' | 'Serve As Ready',
    waiterId?: string
  ) => RestaurantOrder;
  addItemsToOrder: (
    orderId: string,
    items: Array<{ menuItemId: string; name: string; price: number; quantity: number; isVeg: boolean; customizations?: string }>
  ) => void;
  markOrderServed: (orderId: string) => void;
  requestTableCheckout: (restaurantId: string, tableNumber: string) => void;
  completeTableCleaning: (restaurantId: string, tableNumber: string) => Promise<void>;
  createServiceRequest: (restaurantId: string, tableNumber: string, type: ServiceRequestType, details?: string) => void;
  updateServiceRequestStatus: (requestId: string, status: ServiceRequestStatus) => void;

  // Concurrency & Semaphore Engine
  tableAllocationEngine: TableAllocationEngine;
  semaphoreStats: CountingSemaphoreStats[];
  runTestSuite: () => Promise<{ allPassed: boolean; totalDurationMs: number; steps: ConcurrencyTestStep[] }>;
  allocateTableConcurrently: (partySize: number, customerName: string) => Promise<{ success: boolean; message: string }>;
  acquirePreviewMutexLock: (restaurantId: string, tableId: string, userId?: string) => Promise<{ acquired: boolean; lockedBy?: string; message: string }>;
  releasePreviewMutexLock: (restaurantId: string, tableId: string, userId?: string) => Promise<void>;
  toggleSimulatedPreviewLock: (restaurantId: string, tableId: string, externalUserId?: string) => Promise<void>;

  // Admin Workspace
  updateRestaurantVerification: (restaurantId: string, status: VerificationStatus, note?: string) => void;
  updateRestaurantDetails: (restaurantId: string, updates: Partial<Restaurant>) => void;
  resetDemoData: () => void;

  // Toast System
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  dismissToast: (id: string) => void;

  // Search context helper
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
}

const DineFlowContext = createContext<DineFlowContextType | undefined>(undefined);

const STORAGE_KEYS = {
  RESTAURANTS: 'dineflow_restaurants_v2',
  FAVORITES: 'dineflow_favs_v2',
  RESERVATIONS: 'dineflow_reservations_v2',
  QUEUE: 'dineflow_queue_v2',
  CITY: 'dineflow_city_v2',
  PARTNER_ID: 'dineflow_partner_id_v2',
  ROLE: 'dineflow_role_v2',
  CHEF_ID: 'dineflow_chef_id_v2',
  WAITER_ID: 'dineflow_waiter_id_v2',
  STATIONS: 'dineflow_stations_v2',
  CHEFS: 'dineflow_chefs_v2',
  WAITERS: 'dineflow_waiters_v2',
  ORDERS: 'dineflow_orders_v2',
  TASKS: 'dineflow_tasks_v2',
  REQUESTS: 'dineflow_requests_v2'
};

export const DineFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.CITY) || 'Warangal (Hanamkonda & Kazipet)';
  });
  const [partnerRestaurantId, setPartnerRestaurantId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.PARTNER_ID) || 'res-03'; // Aroma Fine Dine
  });
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    return (localStorage.getItem(STORAGE_KEYS.ROLE) as UserRole) || 'customer';
  });
  const [activeChefId, setActiveChefId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.CHEF_ID) || 'chef-101'; // Mohammed Rafi (Rice & Biryani)
  });
  const [activeWaiterId, setActiveWaiterId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.WAITER_ID) || 'waiter-201'; // Rahul Sharma
  });

  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Singleton instance of academic TableAllocationEngine (counting semaphores + mutex)
  const allocationEngine = useMemo(() => new TableAllocationEngine(), []);
  const previewMutex = useMemo(() => new AsyncMutex(), []);

  // Restaurants State
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RESTAURANTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 35) {
          const flagshipIds = [
            'res-lakeside-bistro',
            'res-skyline-ember',
            'res-botanica-glasshouse',
            'res-onyx-flame'
          ];
          const existingMap = new Map<string, Restaurant>(parsed.map((r: Restaurant) => [r.id, r]));
          const missingFlagships = flagshipIds
            .filter(id => !existingMap.has(id))
            .map(id => SEED_RESTAURANTS.find(r => r.id === id))
            .filter((r): r is Restaurant => Boolean(r));

          const merged = parsed.map((r: Restaurant) => {
            const seedMatch = SEED_RESTAURANTS.find(sr => sr.id === r.id);
            if (seedMatch?.themeConfig && !r.themeConfig) {
              return { ...r, themeConfig: seedMatch.themeConfig };
            }
            return r;
          });
          return [...missingFlagships, ...merged];
        }
      }
    } catch {}
    return SEED_RESTAURANTS;
  });

  // Kitchen Stations State
  const [kitchenStations, setKitchenStations] = useState<KitchenStation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STATIONS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_KITCHEN_STATIONS;
  });

  // Chefs State
  const [chefs, setChefs] = useState<ChefUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHEFS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_CHEFS;
  });

  // Waiters State
  const [waiters, setWaiters] = useState<WaiterUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WAITERS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_WAITERS;
  });

  // Orders State
  const [orders, setOrders] = useState<RestaurantOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_ORDERS;
  });

  // Kitchen Tasks State
  const [kitchenTasks, setKitchenTasks] = useState<KitchenTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_KITCHEN_TASKS;
  });

  // Service Requests State
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REQUESTS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_SERVICE_REQUESTS;
  });

  // Favorites State
  const [favoriteRestaurantIds, setFavoriteRestaurantIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : ['res-01', 'res-03', 'res-15'];
    } catch {
      return ['res-01', 'res-03', 'res-15'];
    }
  });

  // Reservations State
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const flagshipSeedReservations: Reservation[] = [
      {
        id: 'resv-lb-1',
        bookingCode: 'SH-LB-1042',
        restaurantId: 'res-lakeside-bistro',
        restaurantName: 'The Lakeside Bistro',
        customerName: 'Vikramaditya Rao',
        customerPhone: '+91 98491 77210',
        customerEmail: 'vikram.rao@sahora.in',
        date: '2026-11-12',
        timeSlot: '05:30 PM',
        guestCount: 2,
        seatingPreference: 'Indoor A/C',
        tableId: 'lb-w3',
        tableNumber: 'W-03',
        specialRequests: 'Lakefront sunset window seat for anniversary toast.',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'resv-lb-2',
        bookingCode: 'SH-LB-1089',
        restaurantId: 'res-lakeside-bistro',
        restaurantName: 'The Lakeside Bistro',
        customerName: 'Meera Deshmukh',
        customerPhone: '+91 99123 44512',
        customerEmail: 'meera.d@sahora.in',
        date: '2026-11-12',
        timeSlot: '07:00 PM',
        guestCount: 2,
        seatingPreference: 'Outdoor Patio',
        tableId: 'lb-p2',
        tableNumber: 'P-02',
        specialRequests: 'Cedar patio table near pergola lights.',
        status: 'Seated',
        createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
      },
      {
        id: 'resv-se-1',
        bookingCode: 'SH-SE-3018',
        restaurantId: 'res-skyline-ember',
        restaurantName: 'Skyline Ember',
        customerName: 'Aarav Nambiar',
        customerPhone: '+91 97011 82340',
        customerEmail: 'aarav.n@sahora.in',
        date: '2026-11-12',
        timeSlot: '08:00 PM',
        guestCount: 2,
        seatingPreference: 'Rooftop Terrace',
        tableId: 'se-e3',
        tableNumber: 'E-03',
        specialRequests: 'City skyline railing seat with fire-pit lighting.',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'resv-se-2',
        bookingCode: 'SH-SE-3055',
        restaurantId: 'res-skyline-ember',
        restaurantName: 'Skyline Ember',
        customerName: 'Niharika Varma',
        customerPhone: '+91 98482 31099',
        customerEmail: 'niharika.v@sahora.in',
        date: '2026-11-12',
        timeSlot: '07:30 PM',
        guestCount: 6,
        seatingPreference: 'Rooftop Terrace',
        tableId: 'se-fp2',
        tableNumber: 'FP-02',
        specialRequests: 'Birthday celebration fire-pit booth.',
        status: 'Seated',
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
      },
      {
        id: 'resv-bg-1',
        bookingCode: 'SH-BG-4410',
        restaurantId: 'res-botanica-glasshouse',
        restaurantName: 'Botanica Glasshouse',
        customerName: 'Ananya Krishnan',
        customerPhone: '+91 90001 55320',
        customerEmail: 'ananya.k@sahora.in',
        date: '2026-11-12',
        timeSlot: '01:30 PM',
        guestCount: 2,
        seatingPreference: 'Outdoor Patio',
        tableId: 'bg-k3',
        tableNumber: 'K-03',
        specialRequests: 'Koi pond marble bistro table under wrought-iron arch.',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'resv-of-1',
        bookingCode: 'SH-OF-7721',
        restaurantId: 'res-onyx-flame',
        restaurantName: 'Onyx & Flame',
        customerName: 'Siddharth Menon',
        customerPhone: '+91 98850 61209',
        customerEmail: 'siddharth.m@sahora.in',
        date: '2026-11-12',
        timeSlot: '08:30 PM',
        guestCount: 2,
        seatingPreference: 'Indoor A/C',
        tableId: 'of-t2',
        tableNumber: 'T-02',
        specialRequests: 'Front-row Teppanyaki sear counter seats.',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      }
    ];

    const baseReservations: Reservation[] = [
      ...flagshipSeedReservations,
      {
        id: 'resv-demo-1',
        bookingCode: 'DF-WAR-8492',
        restaurantId: 'res-03',
        restaurantName: 'Aroma Fine Dine Restaurant',
        customerName: 'Snehith Vuppula',
        customerPhone: '+91 98490 12345',
        customerEmail: 'vuppulasnehith@gmail.com',
        date: '2026-11-12',
        timeSlot: '08:00 PM',
        guestCount: 2,
        seatingPreference: 'Indoor A/C',
        tableId: 't1',
        tableNumber: 'A-01',
        specialRequests: 'Quiet window booth for anniversary celebration.',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'resv-demo-2',
        bookingCode: 'DF-WAR-5120',
        restaurantId: 'res-01',
        restaurantName: 'Platform 65 - Train Theme Restaurant',
        customerName: 'Snehith Vuppula',
        customerPhone: '+91 98490 12345',
        customerEmail: 'vuppulasnehith@gmail.com',
        date: '2026-10-28',
        timeSlot: '01:30 PM',
        guestCount: 4,
        seatingPreference: 'Indoor A/C',
        tableNumber: 'T-04',
        specialRequests: 'Toy train track delivery seat requested for kids.',
        status: 'Completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString()
      },
      {
        id: 'resv-demo-3',
        bookingCode: 'DF-WAR-2209',
        restaurantId: 'res-02',
        restaurantName: 'Aranyam Jungle Theme Restaurant',
        customerName: 'Snehith Vuppula',
        customerPhone: '+91 98490 12345',
        customerEmail: 'vuppulasnehith@gmail.com',
        date: '2026-10-14',
        timeSlot: '07:30 PM',
        guestCount: 6,
        seatingPreference: 'Outdoor Patio',
        tableNumber: 'J-02',
        specialRequests: 'Rustic forest booth reservation.',
        status: 'Cancelled',
        cancellationReason: 'Emergency client travel meeting',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 24).toISOString()
      }
    ];

    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
      if (saved) {
        const parsed = JSON.parse(saved) as Reservation[];
        if (Array.isArray(parsed)) {
          const existingIds = new Set(parsed.map(r => r.id));
          const missingFlagships = flagshipSeedReservations.filter(r => !existingIds.has(r.id));
          return [...missingFlagships, ...parsed];
        }
      }
    } catch {}
    return baseReservations;
  });

  // Queue State
  const [queueTokens, setQueueTokens] = useState<QueueToken[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.QUEUE);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'q-demo-1',
        tokenNumber: 'Q-04',
        restaurantId: 'res-01',
        restaurantName: 'Platform 65',
        customerName: 'Snehith Vuppula',
        customerPhone: '+91 98490 12345',
        guestCount: 4,
        positionInQueue: 2,
        estimatedWaitMinutes: 15,
        status: 'Waiting',
        joinedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString()
      }
    ];
  });

  // Sync Semaphore with active restaurant tables
  useEffect(() => {
    const currentRest = restaurants.find(r => r.id === partnerRestaurantId) || restaurants[0];
    if (currentRest && currentRest.tables) {
      allocationEngine.syncWithTables(currentRest.tables);
    }
  }, [restaurants, partnerRestaurantId, allocationEngine]);

  // Sync persistence
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESTAURANTS, JSON.stringify(restaurants));
  }, [restaurants]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(kitchenStations));
  }, [kitchenStations]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHEFS, JSON.stringify(chefs));
  }, [chefs]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WAITERS, JSON.stringify(waiters));
  }, [waiters]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(kitchenTasks));
  }, [kitchenTasks]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(serviceRequests));
  }, [serviceRequests]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favoriteRestaurantIds));
  }, [favoriteRestaurantIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(reservations));
  }, [reservations]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.QUEUE, JSON.stringify(queueTokens));
  }, [queueTokens]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, currentRole);
  }, [currentRole]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHEF_ID, activeChefId);
  }, [activeChefId]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WAITER_ID, activeWaiterId);
  }, [activeWaiterId]);

  // Toast Helpers
  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const openRestaurantDetail = (restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    setCurrentView('restaurant-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getRestaurant = (id: string) => {
    return restaurants.find(r => r.id === id);
  };

  const toggleFavoriteRestaurant = (id: string) => {
    setFavoriteRestaurantIds(prev => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter(item => item !== id) : [...prev, id];
      const target = restaurants.find(r => r.id === id);
      showToast(
        exists
          ? `Removed ${target?.name || 'Restaurant'} from favorites`
          : `Saved ${target?.name || 'Restaurant'} to your favorites!`,
        'info'
      );
      return updated;
    });
  };

  const isRestaurantFavorite = (id: string) => {
    return favoriteRestaurantIds.includes(id);
  };

  // Customer Reservations
  const createReservation = (booking: Omit<Reservation, 'id' | 'bookingCode' | 'createdAt' | 'status'>): Reservation => {
    const randomCode = `DF-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReservation: Reservation = {
      ...booking,
      id: `resv-${Date.now()}`,
      bookingCode: randomCode,
      createdAt: new Date().toISOString(),
      status: 'Confirmed'
    };

    setReservations(prev => [newReservation, ...prev]);

    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === booking.restaurantId) {
          const updatedTables = [...r.tables];
          let targetIdx = -1;
          if (booking.tableId) {
            targetIdx = updatedTables.findIndex(t => t.id === booking.tableId);
          } else if (booking.tableNumber) {
            targetIdx = updatedTables.findIndex(t => t.tableNumber === booking.tableNumber);
          } else {
            targetIdx = updatedTables.findIndex(t => t.status === 'Available' && t.capacity >= booking.guestCount);
          }

          if (targetIdx !== -1) {
            updatedTables[targetIdx] = { ...updatedTables[targetIdx], status: 'Reserved', lockedByUserId: null };
            newReservation.tableId = updatedTables[targetIdx].id;
            newReservation.tableNumber = updatedTables[targetIdx].tableNumber;
          }
          return { ...r, tables: updatedTables };
        }
        return r;
      })
    );

    showToast(`Table reserved successfully! Booking Code: ${randomCode}`, 'success');
    return newReservation;
  };

  const cancelReservation = (id: string, reason?: string) => {
    let releasedTableInfo: { restaurantId: string; tableId?: string; tableNumber?: string } | null = null;
    
    setReservations(prev =>
      prev.map(r => {
        if (r.id === id) {
          releasedTableInfo = {
            restaurantId: r.restaurantId,
            tableId: r.tableId,
            tableNumber: r.tableNumber
          };
          return { ...r, status: 'Cancelled' as const, cancellationReason: reason || 'Customer requested cancellation' };
        }
        return r;
      })
    );

    if (releasedTableInfo) {
      const info = releasedTableInfo as { restaurantId: string; tableId?: string; tableNumber?: string };
      setRestaurants(prev =>
        prev.map(r => {
          if (r.id === info.restaurantId) {
            return {
              ...r,
              tables: r.tables.map(t => {
                if ((info.tableId && t.id === info.tableId) || (info.tableNumber && t.tableNumber === info.tableNumber)) {
                  return { ...t, status: 'Available' as const };
                }
                return t;
              })
            };
          }
          return r;
        })
      );
    }

    showToast('Reservation cancelled. The table has been released.', 'info');
  };

  const updateReservationStatus = (id: string, status: Reservation['status']) => {
    let tableSync: { restaurantId: string; tableId?: string; tableNumber?: string } | null = null;
    setReservations(prev =>
      prev.map(r => {
        if (r.id === id) {
          tableSync = { restaurantId: r.restaurantId, tableId: r.tableId, tableNumber: r.tableNumber };
          return { ...r, status };
        }
        return r;
      })
    );

    if (tableSync) {
      const info = tableSync as { restaurantId: string; tableId?: string; tableNumber?: string };
      const nextTableStatus: TableStatus =
        status === 'Seated' ? 'Occupied' : status === 'Confirmed' ? 'Reserved' : 'Available';
      setRestaurants(prev =>
        prev.map(r => {
          if (r.id !== info.restaurantId) return r;
          return {
            ...r,
            tables: r.tables.map(t => {
              if ((info.tableId && t.id === info.tableId) || (info.tableNumber && t.tableNumber === info.tableNumber)) {
                return { ...t, status: nextTableStatus, lockedByUserId: nextTableStatus === 'Available' ? null : t.lockedByUserId };
              }
              return t;
            })
          };
        })
      );
    }

    showToast(`Reservation marked as ${status}.`, 'success');
  };

  // Waitlist Queue
  const joinWaitlist = (token: Omit<QueueToken, 'id' | 'tokenNumber' | 'joinedAt' | 'status' | 'positionInQueue'>): QueueToken => {
    const restaurant = getRestaurant(token.restaurantId);
    const existingWaiting = queueTokens.filter(q => q.restaurantId === token.restaurantId && q.status === 'Waiting');
    const position = existingWaiting.length + 1;
    const tokenNum = `Q-0${Math.floor(Math.random() * 80) + 10}`;

    const newToken: QueueToken = {
      ...token,
      id: `queue-${Date.now()}`,
      tokenNumber: tokenNum,
      positionInQueue: position,
      status: 'Waiting',
      joinedAt: new Date().toISOString()
    };

    setQueueTokens(prev => [newToken, ...prev]);

    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === token.restaurantId) {
          return {
            ...r,
            waitingPartyCount: (r.waitingPartyCount || 0) + 1,
            currentWaitTimeMinutes: (r.currentWaitTimeMinutes || 5) + 10
          };
        }
        return r;
      })
    );

    showToast(`You joined the walk-in waitlist at ${restaurant?.name || 'Restaurant'}. Token: ${tokenNum}`, 'success');
    return newToken;
  };

  const leaveWaitlist = (id: string) => {
    setQueueTokens(prev =>
      prev.map(q => {
        if (q.id === id) {
          return { ...q, status: 'Left' as const };
        }
        return q;
      })
    );
    showToast('Left the waiting list queue.', 'info');
  };

  // Partner Dashboard Actions
  const addMenuItem = (restaurantId: string, item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `m-${Date.now()}`
    };
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return { ...r, menu: [...r.menu, newItem] };
        }
        return r;
      })
    );
    showToast(`Added "${item.name}" to menu.`, 'success');
  };

  const updateMenuItem = (restaurantId: string, itemId: string, itemUpdates: Partial<MenuItem>) => {
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            menu: r.menu.map(m => (m.id === itemId ? { ...m, ...itemUpdates } : m))
          };
        }
        return r;
      })
    );
    showToast('Dish details updated.', 'success');
  };

  const deleteMenuItem = (restaurantId: string, itemId: string) => {
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            menu: r.menu.filter(m => m.id !== itemId)
          };
        }
        return r;
      })
    );
    showToast('Dish removed from menu.', 'info');
  };

  const toggleDishAvailability = (restaurantId: string, itemId: string) => {
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            menu: r.menu.map(m => {
              if (m.id === itemId) {
                const nextState = !m.isAvailable;
                showToast(`"${m.name}" marked ${nextState ? 'Available' : 'Sold Out'}`, 'info');
                return { ...m, isAvailable: nextState };
              }
              return m;
            })
          };
        }
        return r;
      })
    );
  };

  const updateTableStatus = (restaurantId: string, tableId: string, newStatus: TableStatus) => {
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            tables: r.tables.map(t => (t.id === tableId ? { ...t, status: newStatus } : t))
          };
        }
        return r;
      })
    );
    showToast(`Table status updated to ${newStatus}`, 'info');
  };

  const addTable = (restaurantId: string, table: Omit<DiningTable, 'id'>) => {
    const newTable: DiningTable = {
      ...table,
      id: `table-${Date.now()}`
    };
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return { ...r, tables: [...r.tables, newTable] };
        }
        return r;
      })
    );
    showToast(`Table ${table.tableNumber} added successfully`, 'success');
  };

  const callNextInQueue = (restaurantId: string) => {
    const waitingList = queueTokens.filter(q => q.restaurantId === restaurantId && q.status === 'Waiting');
    if (waitingList.length === 0) {
      showToast('No guests currently in waitlist.', 'info');
      return;
    }
    const nextGuest = waitingList[0];
    setQueueTokens(prev =>
      prev.map(q => {
        if (q.id === nextGuest.id) {
          return { ...q, status: 'Called' as const };
        }
        return q;
      })
    );
    showToast(`Called token ${nextGuest.tokenNumber} (${nextGuest.customerName})!`, 'success');
  };

  // Kitchen Station & Chef Actions
  const createKitchenStation = (station: Omit<KitchenStation, 'id'>) => {
    const newStation: KitchenStation = {
      ...station,
      id: `st-${Date.now()}`
    };
    setKitchenStations(prev => [...prev, newStation]);
    showToast(`Station "${station.name}" created.`, 'success');
  };

  const updateKitchenStation = (stationId: string, updates: Partial<KitchenStation>) => {
    setKitchenStations(prev =>
      prev.map(s => (s.id === stationId ? { ...s, ...updates } : s))
    );
    showToast('Kitchen station updated.', 'success');
  };

  const assignChefToStation = (chefId: string, stationId: string | null) => {
    setChefs(prev =>
      prev.map(c => (c.id === chefId ? { ...c, assignedStationId: stationId } : c))
    );
    setKitchenStations(prev =>
      prev.map(s => {
        const withoutChef = s.assignedChefIds.filter(id => id !== chefId);
        if (s.id === stationId) {
          return { ...s, assignedChefIds: [...withoutChef, chefId] };
        }
        return { ...s, assignedChefIds: withoutChef };
      })
    );
    const chef = chefs.find(c => c.id === chefId);
    const station = kitchenStations.find(s => s.id === stationId);
    showToast(`Assigned ${chef?.name || 'Chef'} to ${station?.name || 'Unassigned'}`, 'info');
  };

  const acceptKitchenTask = async (taskId: string, chefId: string): Promise<boolean> => {
    const chef = chefs.find(c => c.id === chefId);
    let success = false;

    setKitchenTasks(prev => {
      const task = prev.find(t => t.id === taskId);
      if (!task) return prev;
      if (task.status !== 'PENDING' && task.assignedChefId !== null) {
        showToast(`Task already accepted by another chef.`, 'warning');
        return prev;
      }
      success = true;
      return prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: 'ACCEPTED' as const,
              assignedChefId: chefId,
              assignedChefName: chef?.name || 'Assigned Chef',
              acceptedTime: new Date().toISOString()
            }
          : t
      );
    });

    if (success) {
      showToast(`Task accepted by ${chef?.name || 'Chef'}`, 'success');
    }
    return success;
  };

  const startPreparingKitchenTask = (taskId: string) => {
    setKitchenTasks(prev => {
      const updated = prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: 'PREPARING' as const,
              prepStartTime: new Date().toISOString()
            }
          : t
      );

      // Re-evaluate combined order status
      const targetTask = prev.find(t => t.id === taskId);
      if (targetTask) {
        const orderTasks = updated.filter(t => t.orderId === targetTask.orderId);
        const nextCombined = OrderDistributionEngine.resolveCombinedStatus(orderTasks);
        setOrders(ordList =>
          ordList.map(o => (o.id === targetTask.orderId ? { ...o, combinedStatus: nextCombined } : o))
        );
      }
      return updated;
    });

    showToast('Preparation commenced.', 'info');
  };

  const markKitchenTaskReady = (taskId: string) => {
    let orderToAlert: RestaurantOrder | undefined = undefined;

    setKitchenTasks(prev => {
      const updated = prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: 'READY' as const,
              readyTime: new Date().toISOString()
            }
          : t
      );

      // Re-evaluate combined order status
      const targetTask = prev.find(t => t.id === taskId);
      if (targetTask) {
        const orderTasks = updated.filter(t => t.orderId === targetTask.orderId);
        const nextCombined = OrderDistributionEngine.resolveCombinedStatus(orderTasks);

        setOrders(ordList =>
          ordList.map(o => {
            if (o.id === targetTask.orderId) {
              const updatedOrder = {
                ...o,
                combinedStatus: nextCombined,
                readyAt: nextCombined === 'READY' ? new Date().toISOString() : o.readyAt
              };
              if (nextCombined === 'READY') {
                orderToAlert = updatedOrder;
              }
              return updatedOrder;
            }
            return o;
          })
        );
      }
      return updated;
    });

    showToast('Dish marked READY! Sent to collection counter.', 'success');

    if (orderToAlert) {
      showToast(`🛎️ ORDER ${(orderToAlert as RestaurantOrder).orderNumber} (Table ${(orderToAlert as RestaurantOrder).tableNumber}) IS COMPLETE & READY FOR COLLECTION!`, 'success');
    }
  };

  const reportKitchenTaskDelay = (taskId: string, reason: string) => {
    setKitchenTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: 'DELAYED' as const,
              delayReason: reason
            }
          : t
      )
    );
    showToast(`Preparation delay reported: "${reason}"`, 'warning');
  };

  const reportKitchenItemUnavailable = (taskId: string, reason: string) => {
    setKitchenTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: 'UNAVAILABLE' as const,
              unavailableReason: reason
            }
          : t
      )
    );
    showToast(`⚠️ Item reported unavailable: "${reason}". Notified Floor Manager.`, 'error');
  };

  // Waiter & Order Actions
  const assignTablesToWaiter = (waiterId: string, tableNumbers: string[]) => {
    setWaiters(prev =>
      prev.map(w => (w.id === waiterId ? { ...w, assignedTableNumbers: tableNumbers } : w))
    );
    showToast(`Assigned tables [${tableNumbers.join(', ')}] to waiter.`, 'success');
  };

  const createWaiterUser = (waiter: Omit<WaiterUser, 'id'>) => {
    const newWaiter: WaiterUser = {
      ...waiter,
      id: `waiter-${Date.now()}`
    };
    setWaiters(prev => [...prev, newWaiter]);
    showToast(`Waiter ${waiter.name} onboarded.`, 'success');
  };

  const placeOrder = (
    restaurantId: string,
    tableNumber: string,
    customerName: string,
    partySize: number,
    items: Array<{ menuItemId: string; name: string; price: number; quantity: number; isVeg: boolean; customizations?: string }>,
    servingPreference: 'Serve All Together' | 'Serve As Ready' = 'Serve All Together',
    waiterId?: string
  ): RestaurantOrder => {
    const orderNum = `${Math.floor(1000 + Math.random() * 9000)}`;
    const orderId = `ORD-${orderNum}`;
    const waiter = waiters.find(w => w.id === waiterId) || waiters[0];

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const taxes = Math.round(subtotal * 0.05 * 100) / 100;
    const grandTotal = subtotal + taxes;

    const initialOrderItems = items.map((item, idx) => ({
      id: `oi-${Date.now()}-${idx}`,
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      isVeg: item.isVeg,
      stationId: null,
      stationName: '',
      customizations: item.customizations,
      status: 'PENDING' as const,
      taskId: `task-${Date.now()}-${idx}`
    }));

    const newOrder: RestaurantOrder = {
      id: orderId,
      orderNumber: orderNum,
      restaurantId,
      tableNumber,
      customerName,
      partySize,
      waiterId: waiter?.id || null,
      waiterName: waiter?.name || 'Floor Waiter',
      items: initialOrderItems,
      combinedStatus: 'PENDING',
      servingPreference,
      totalAmount: subtotal,
      taxesAmount: taxes,
      grandTotal,
      createdAt: new Date().toISOString(),
      isPaid: false
    };

    // Split order items to kitchen tasks
    const relevantStations = kitchenStations.filter(s => s.restaurantId === restaurantId);
    const tasks = OrderDistributionEngine.splitOrderToTasks(newOrder, relevantStations);

    // Map back station info into items
    newOrder.items = newOrder.items.map(item => {
      const matchingTask = tasks.find(t => t.id === item.taskId);
      return {
        ...item,
        stationId: matchingTask ? matchingTask.stationId : null,
        stationName: matchingTask ? matchingTask.stationName : 'Unassigned'
      };
    });

    setOrders(prev => [newOrder, ...prev]);
    setKitchenTasks(prev => [...tasks, ...prev]);

    // Ensure table is marked as OCCUPIED
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            tables: r.tables.map(t => (t.tableNumber === tableNumber ? { ...t, status: 'Occupied' as const } : t))
          };
        }
        return r;
      })
    );

    showToast(`Order #${orderNum} submitted to kitchen (${tasks.length} station tasks generated).`, 'success');
    return newOrder;
  };

  const addItemsToOrder = (
    orderId: string,
    items: Array<{ menuItemId: string; name: string; price: number; quantity: number; isVeg: boolean; customizations?: string }>
  ) => {
    const existingOrder = orders.find(o => o.id === orderId);
    if (!existingOrder) return;

    const newOrderItems = items.map((item, idx) => ({
      id: `oi-add-${Date.now()}-${idx}`,
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      isVeg: item.isVeg,
      stationId: null,
      stationName: '',
      customizations: item.customizations,
      status: 'PENDING' as const,
      taskId: `task-add-${Date.now()}-${idx}`
    }));

    const additionalSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newTotal = existingOrder.totalAmount + additionalSubtotal;
    const newTaxes = Math.round(newTotal * 0.05 * 100) / 100;
    const newGrandTotal = newTotal + newTaxes;

    const tempOrder: RestaurantOrder = {
      ...existingOrder,
      items: newOrderItems
    };

    const relevantStations = kitchenStations.filter(s => s.restaurantId === existingOrder.restaurantId);
    const generatedTasks = OrderDistributionEngine.splitOrderToTasks(tempOrder, relevantStations);

    const mappedNewItems = newOrderItems.map(item => {
      const match = generatedTasks.find(t => t.id === item.taskId);
      return {
        ...item,
        stationId: match ? match.stationId : null,
        stationName: match ? match.stationName : 'Unassigned'
      };
    });

    setOrders(prev =>
      prev.map(o => {
        if (o.id === orderId) {
          return {
            ...o,
            items: [...o.items, ...mappedNewItems],
            combinedStatus: 'PREPARING',
            totalAmount: newTotal,
            taxesAmount: newTaxes,
            grandTotal: newGrandTotal
          };
        }
        return o;
      })
    );

    setKitchenTasks(prev => [...generatedTasks, ...prev]);
    showToast(`Added ${items.length} items to Order #${existingOrder.orderNumber}. Kitchen tasks routed.`, 'success');
  };

  const markOrderServed = (orderId: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId
          ? {
              ...o,
              combinedStatus: 'SERVED' as const,
              servedAt: new Date().toISOString()
            }
          : o
      )
    );
    showToast(`Order marked SERVED to guests.`, 'success');
  };

  const requestTableCheckout = (restaurantId: string, tableNumber: string) => {
    // Waiter requests checkout: changes table to CLEANING (not Available directly!)
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            tables: r.tables.map(t =>
              t.tableNumber === tableNumber ? { ...t, status: 'Cleaning' as const } : t
            )
          };
        }
        return r;
      })
    );

    // Mark active order for this table as paid
    setOrders(prev =>
      prev.map(o => (o.tableNumber === tableNumber && o.restaurantId === restaurantId ? { ...o, isPaid: true } : o))
    );

    showToast(`Bill settled for Table ${tableNumber}. Table marked for CLEANING.`, 'info');
  };

  const completeTableCleaning = async (restaurantId: string, tableNumber: string) => {
    const currentRest = restaurants.find(r => r.id === restaurantId);
    if (!currentRest) return;

    // Release table through centralized Counting Semaphore engine
    const result = await allocationEngine.releaseTable(currentRest.tables, tableNumber);

    setRestaurants(prev =>
      prev.map(r => (r.id === restaurantId ? { ...r, tables: result.updatedTables } : r))
    );

    showToast(result.message, 'success');
  };

  const createServiceRequest = (restaurantId: string, tableNumber: string, type: ServiceRequestType, details?: string) => {
    const waiter = waiters.find(w => w.assignedTableNumbers.includes(tableNumber)) || waiters[0];
    const newRequest: ServiceRequest = {
      id: `sr-${Date.now()}`,
      restaurantId,
      tableNumber,
      requestType: type,
      details,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
      assignedWaiterId: waiter?.id,
      assignedWaiterName: waiter?.name,
      urgency: type === 'Bill Request' ? 'High' : 'Medium'
    };

    setServiceRequests(prev => [newRequest, ...prev]);
    showToast(`Service request: "${type}" logged for Table ${tableNumber}.`, 'info');
  };

  const updateServiceRequestStatus = (requestId: string, status: ServiceRequestStatus) => {
    setServiceRequests(prev =>
      prev.map(sr =>
        sr.id === requestId
          ? {
              ...sr,
              status,
              completedAt: status === 'COMPLETED' ? new Date().toISOString() : sr.completedAt
            }
          : sr
      )
    );
    showToast(`Service request updated to ${status}.`, 'success');
  };

  // Concurrency Engine & Table Allocation
  const allocateTableConcurrently = async (partySize: number, customerName: string) => {
    const currentRest = restaurants.find(r => r.id === partnerRestaurantId) || restaurants[0];
    const res = await allocationEngine.allocateTable(currentRest.tables, partySize, customerName);

    if (res.success && res.table) {
      setRestaurants(prev =>
        prev.map(r => (r.id === partnerRestaurantId ? { ...r, tables: res.updatedTables } : r))
      );
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'warning');
    }

    return { success: res.success, message: res.message };
  };

  const acquirePreviewMutexLock = async (
    restaurantId: string,
    tableId: string,
    userId: string = 'You_Guest'
  ): Promise<{ acquired: boolean; lockedBy?: string; message: string }> => {
    return await previewMutex.runExclusive(async () => {
      const targetRest = restaurants.find(r => r.id === restaurantId);
      const targetTable = targetRest?.tables.find(t => t.id === tableId);
      if (!targetTable) {
        return { acquired: false, message: 'Table not found in allocation registry.' };
      }
      if (targetTable.lockedByUserId && targetTable.lockedByUserId !== userId) {
        return {
          acquired: false,
          lockedBy: targetTable.lockedByUserId,
          message: `Mutex Blocked: Table ${targetTable.tableNumber} is LOCKED FOR PREVIEW by ${targetTable.lockedByUserId}.`
        };
      }
      if (targetTable.status !== 'Available') {
        return {
          acquired: false,
          message: `Table ${targetTable.tableNumber} is currently ${targetTable.status}.`
        };
      }

      setRestaurants(prev =>
        prev.map(r => {
          if (r.id !== restaurantId) return r;
          return {
            ...r,
            tables: r.tables.map(t => {
              // Release any previous preview lock held by this same userId in this restaurant
              if (t.lockedByUserId === userId && t.id !== tableId) {
                return { ...t, lockedByUserId: null };
              }
              if (t.id === tableId) {
                return { ...t, lockedByUserId: userId };
              }
              return t;
            })
          };
        })
      );

      return {
        acquired: true,
        lockedBy: userId,
        message: `Mutex Lock Acquired for Table ${targetTable.tableNumber} (${userId}).`
      };
    }, userId);
  };

  const releasePreviewMutexLock = async (
    restaurantId: string,
    tableId: string,
    userId: string = 'You_Guest'
  ): Promise<void> => {
    await previewMutex.runExclusive(async () => {
      setRestaurants(prev =>
        prev.map(r => {
          if (r.id !== restaurantId) return r;
          return {
            ...r,
            tables: r.tables.map(t =>
              t.id === tableId && (!userId || t.lockedByUserId === userId)
                ? { ...t, lockedByUserId: null }
                : t
            )
          };
        })
      );
    }, userId);
  };

  const toggleSimulatedPreviewLock = async (
    restaurantId: string,
    tableId: string,
    externalUserId: string = 'User_99'
  ): Promise<void> => {
    await previewMutex.runExclusive(async () => {
      const rest = restaurants.find(r => r.id === restaurantId);
      const tbl = rest?.tables.find(t => t.id === tableId);
      if (!tbl) return;

      const isCurrentlyLockedByExt = tbl.lockedByUserId === externalUserId;
      setRestaurants(prev =>
        prev.map(r => {
          if (r.id !== restaurantId) return r;
          return {
            ...r,
            tables: r.tables.map(t =>
              t.id === tableId
                ? { ...t, lockedByUserId: isCurrentlyLockedByExt ? null : externalUserId }
                : t
            )
          };
        })
      );

      showToast(
        isCurrentlyLockedByExt
          ? `Mutex Released: ${externalUserId} closed preview on Table ${tbl.tableNumber}. Semaphore updated.`
          : `Mutex Acquired: ${externalUserId} locked Table ${tbl.tableNumber} for 3D preview.`,
        isCurrentlyLockedByExt ? 'info' : 'warning'
      );
    }, externalUserId);
  };

  const runTestSuite = async () => {
    return await runDineFlowTestSuite();
  };

  const semaphoreStats = useMemo(() => {
    return allocationEngine.getSemaphoreStats();
  }, [allocationEngine, restaurants]);

  // Administrator Actions
  const updateRestaurantVerification = (restaurantId: string, status: VerificationStatus, note?: string) => {
    const today = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id === restaurantId) {
          return {
            ...r,
            verificationStatus: status,
            lastVerifiedDate: status === 'Verified' ? today : r.lastVerifiedDate
          };
        }
        return r;
      })
    );
    showToast(`Listing status updated to "${status}"`, 'info');
  };

  const updateRestaurantDetails = (restaurantId: string, updates: Partial<Restaurant>) => {
    setRestaurants(prev =>
      prev.map(r => (r.id === restaurantId ? { ...r, ...updates } : r))
    );
    showToast('Restaurant record saved.', 'success');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEYS.RESTAURANTS);
    localStorage.removeItem(STORAGE_KEYS.RESERVATIONS);
    localStorage.removeItem(STORAGE_KEYS.QUEUE);
    localStorage.removeItem(STORAGE_KEYS.STATIONS);
    localStorage.removeItem(STORAGE_KEYS.CHEFS);
    localStorage.removeItem(STORAGE_KEYS.WAITERS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    setRestaurants(SEED_RESTAURANTS);
    setKitchenStations(SEED_KITCHEN_STATIONS);
    setChefs(SEED_CHEFS);
    setWaiters(SEED_WAITERS);
    setOrders(SEED_ORDERS);
    setKitchenTasks(SEED_KITCHEN_TASKS);
    setServiceRequests(SEED_SERVICE_REQUESTS);
    showToast('Reset all data to pristine initial state.', 'info');
  };

  return (
    <DineFlowContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedRestaurantId,
        openRestaurantDetail,
        selectedCity,
        setSelectedCity,
        currentRole,
        setCurrentRole,
        activeChefId,
        setActiveChefId,
        activeWaiterId,
        setActiveWaiterId,
        restaurants,
        getRestaurant,
        favoriteRestaurantIds,
        toggleFavoriteRestaurant,
        isRestaurantFavorite,
        reservations,
        createReservation,
        cancelReservation,
        updateReservationStatus,
        queueTokens,
        joinWaitlist,
        leaveWaitlist,
        partnerRestaurantId,
        setPartnerRestaurantId,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleDishAvailability,
        updateTableStatus,
        addTable,
        callNextInQueue,
        kitchenStations,
        chefs,
        kitchenTasks,
        createKitchenStation,
        updateKitchenStation,
        assignChefToStation,
        acceptKitchenTask,
        startPreparingKitchenTask,
        markKitchenTaskReady,
        reportKitchenTaskDelay,
        reportKitchenItemUnavailable,
        waiters,
        orders,
        serviceRequests,
        assignTablesToWaiter,
        createWaiterUser,
        placeOrder,
        addItemsToOrder,
        markOrderServed,
        requestTableCheckout,
        completeTableCleaning,
        createServiceRequest,
        updateServiceRequestStatus,
        tableAllocationEngine: allocationEngine,
        semaphoreStats,
        runTestSuite,
        allocateTableConcurrently,
        acquirePreviewMutexLock,
        releasePreviewMutexLock,
        toggleSimulatedPreviewLock,
        updateRestaurantVerification,
        updateRestaurantDetails,
        resetDemoData,
        toasts,
        showToast,
        dismissToast,
        globalSearchQuery,
        setGlobalSearchQuery
      }}
    >
      {children}
    </DineFlowContext.Provider>
  );
};

export const useDineFlow = () => {
  const context = useContext(DineFlowContext);
  if (!context) {
    throw new Error('useDineFlow must be used within a DineFlowProvider');
  }
  return context;
};

// Official SAHORA exports
export type SahoraContextType = DineFlowContextType;
export const SahoraContext = DineFlowContext;
export const SahoraProvider = DineFlowProvider;
export const useSahora = useDineFlow;
