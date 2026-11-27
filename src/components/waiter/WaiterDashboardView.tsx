/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import {
  RestaurantOrder,
  TableStatus,
  ServiceRequest,
  DiningTable,
  ServiceRequestType
} from '../../types/index.ts';
import {
  UserCheck,
  LayoutGrid,
  Utensils,
  BellRing,
  Receipt,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  Coffee,
  Check,
  Send,
  Trash2,
  ChevronRight,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export const WaiterDashboardView: React.FC = () => {
  const {
    waiters,
    activeWaiterId,
    setActiveWaiterId,
    orders,
    restaurants,
    partnerRestaurantId,
    getRestaurant,
    placeOrder,
    addItemsToOrder,
    markOrderServed,
    requestTableCheckout,
    completeTableCleaning,
    serviceRequests,
    createServiceRequest,
    updateServiceRequestStatus,
    showToast
  } = useDineFlow();

  const currentWaiter = waiters.find(w => w.id === activeWaiterId) || waiters[0];
  const restaurant = getRestaurant(partnerRestaurantId) || restaurants[0];

  const [viewScope, setViewScope] = useState<'assigned' | 'all'>('assigned');
  const [selectedTable, setSelectedTable] = useState<DiningTable | null>(null);

  // New Order / Add Item Modal State
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [targetTableNumber, setTargetTableNumber] = useState('');
  const [orderCustomerName, setOrderCustomerName] = useState('');
  const [orderPartySize, setOrderPartySize] = useState(2);
  const [selectedDishes, setSelectedDishes] = useState<Array<{
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    isVeg: boolean;
    customizations?: string;
  }>>([]);

  // Bill & Checkout Modal State
  const [billModalOrder, setBillModalOrder] = useState<RestaurantOrder | null>(null);

  // New Service Request Modal State
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceReqType, setServiceReqType] = useState<ServiceRequestType>('Water');
  const [serviceReqTable, setServiceReqTable] = useState('');
  const [serviceReqNote, setServiceReqNote] = useState('');

  // Filter tables according to assigned scope
  const visibleTables = useMemo(() => {
    if (!restaurant) return [];
    if (viewScope === 'all') return restaurant.tables;
    return restaurant.tables.filter(t => currentWaiter.assignedTableNumbers.includes(t.tableNumber));
  }, [restaurant, viewScope, currentWaiter]);

  // Relevant active orders
  const relevantOrders = useMemo(() => {
    return orders.filter(o => o.restaurantId === restaurant?.id);
  }, [orders, restaurant]);

  // Metrics
  const assignedCount = restaurant?.tables.filter(t => currentWaiter.assignedTableNumbers.includes(t.tableNumber)).length || 0;
  const occupiedCount = visibleTables.filter(t => t.status === 'Occupied').length;
  const ordersReadyCount = relevantOrders.filter(o => o.combinedStatus === 'READY').length;
  const pendingRequestsCount = serviceRequests.filter(sr => sr.status === 'PENDING').length;

  const handleAddDishToSelection = (menuItem: any) => {
    setSelectedDishes(prev => {
      const existing = prev.find(d => d.menuItemId === menuItem.id);
      if (existing) {
        return prev.map(d => d.menuItemId === menuItem.id ? { ...d, quantity: d.quantity + 1 } : d);
      }
      return [...prev, {
        menuItemId: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        isVeg: menuItem.isVeg,
        customizations: ''
      }];
    });
  };

  const handleRemoveDishFromSelection = (menuItemId: string) => {
    setSelectedDishes(prev => prev.filter(d => d.menuItemId !== menuItemId));
  };

  const handleSubmitNewOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDishes.length === 0) {
      showToast('Select at least one dish for the order.', 'warning');
      return;
    }

    // Check if table already has an active order
    const existingOrder = relevantOrders.find(o => o.tableNumber === targetTableNumber && o.combinedStatus !== 'SERVED');

    if (existingOrder) {
      // Append items to existing order
      addItemsToOrder(existingOrder.id, selectedDishes);
    } else {
      // Create new order
      placeOrder(
        restaurant.id,
        targetTableNumber,
        orderCustomerName || `Table ${targetTableNumber} Guest`,
        orderPartySize,
        selectedDishes,
        'Serve All Together',
        currentWaiter.id
      );
    }

    setShowOrderModal(false);
    setSelectedDishes([]);
  };

  const handleCreateServiceRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceReqTable) return;
    createServiceRequest(restaurant.id, serviceReqTable, serviceReqType, serviceReqNote);
    setShowServiceModal(false);
    setServiceReqNote('');
  };

  return (
    <div className="w-full pb-20">
      
      {/* Top Waiter Header */}
      <div className="border-b border-neutral-800 bg-neutral-900/90 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-bold shadow-md">
              <UserCheck className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="text-[#C7A879] font-medium">SAHORA Floor Operations</span>
                <span>/</span>
                <span className="text-white font-medium">{restaurant?.name}</span>
                <span>/</span>
                <span className="text-[#C7A879] font-semibold">{currentWaiter.name}</span>
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Waiter Floor Station</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-normal">
                  Mobile Responsive
                </span>
              </h1>
            </div>
          </div>

          {/* Waiter Switcher & Scope Filter */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800">
              <span className="text-neutral-400">Waiter:</span>
              <select
                value={activeWaiterId}
                onChange={e => {
                  setActiveWaiterId(e.target.value);
                  showToast('Switched active waiter profile', 'info');
                }}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                {waiters.map(w => (
                  <option key={w.id} value={w.id} className="bg-neutral-900 text-white">
                    {w.name} (Tables: {w.assignedTableNumbers.join(', ')})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
              <button
                onClick={() => setViewScope('assigned')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewScope === 'assigned'
                    ? 'bg-neutral-800 text-cyan-400 font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                My Section ({assignedCount})
              </button>
              <button
                onClick={() => setViewScope('all')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewScope === 'all'
                    ? 'bg-neutral-800 text-cyan-400 font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                All Restaurant Tables
              </button>
            </div>

            <button
              onClick={() => {
                setTargetTableNumber(currentWaiter.assignedTableNumbers[0] || 'T-01');
                setShowOrderModal(true);
              }}
              className="px-3.5 py-2 bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Take Table Order</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Floor Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
            <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Assigned Tables</span>
            <div className="text-2xl font-bold font-mono text-white mt-1">
              {currentWaiter.assignedTableNumbers.length} Tables
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5 truncate">
              {currentWaiter.assignedTableNumbers.join(', ')}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
            <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">Active Dining Parties</span>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
              {occupiedCount}
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5">
              Seated in your assigned area
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Ready at Pass</span>
              {ordersReadyCount > 0 && (
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
              {ordersReadyCount}
            </div>
            <div className="text-[11px] text-emerald-400/80 mt-0.5">
              {ordersReadyCount > 0 ? 'Collect immediately!' : 'No orders waiting at pass'}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Service Calls</span>
              {pendingRequestsCount > 0 && (
                <BellRing className="h-4 w-4 text-amber-400 animate-bounce" />
              )}
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
              {pendingRequestsCount}
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5">
              Water, cutlery or assistance
            </div>
          </div>

        </div>

        {/* READY FOR COLLECTION NOTIFICATION BANNER */}
        {ordersReadyCount > 0 && (
          <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-neutral-950 font-bold">
                <BellRing className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  {ordersReadyCount} Order(s) are READY for Collection at the Pass!
                </h4>
                <p className="text-xs text-emerald-300">
                  All station preparation tasks have been completed by the chefs. Please collect and serve hot.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {relevantOrders.filter(o => o.combinedStatus === 'READY').map(readyOrd => (
                <button
                  key={readyOrd.id}
                  onClick={() => markOrderServed(readyOrd.id)}
                  className="px-3.5 py-2 bg-emerald-400 hover:bg-emerald-300 text-neutral-950 font-bold text-xs rounded-lg transition-colors shadow-sm"
                >
                  Collect & Mark Served (Table {readyOrd.tableNumber})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 1: VISUAL FLOOR TABLE LAYOUT */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Interactive Floor Tables Grid
              </h2>
              <p className="text-xs text-neutral-400">
                Tap any table to inspect orders, take an order, request the bill, or record cleaning
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setShowServiceModal(true)}
                className="px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-900 text-neutral-200 hover:text-white flex items-center gap-1.5"
              >
                <Coffee className="h-3.5 w-3.5 text-amber-400" />
                <span>Log Service Request</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {visibleTables.map(tbl => {
              const activeOrder = relevantOrders.find(o => o.tableNumber === tbl.tableNumber && o.combinedStatus !== 'SERVED');
              const isAssignedToMe = currentWaiter.assignedTableNumbers.includes(tbl.tableNumber);

              let statusBorder = 'border-emerald-500/40 bg-emerald-950/10 text-emerald-400';
              if (tbl.status === 'Occupied') statusBorder = 'border-red-500/50 bg-red-950/20 text-red-400';
              if (tbl.status === 'Reserved') statusBorder = 'border-amber-500/40 bg-amber-950/10 text-amber-400';
              if (tbl.status === 'Cleaning') statusBorder = 'border-blue-500/40 bg-blue-950/20 text-blue-400';

              return (
                <button
                  key={tbl.id}
                  type="button"
                  onClick={() => setSelectedTable(tbl)}
                  className={`relative p-3.5 rounded-xl border text-left transition-all hover:scale-[1.02] flex flex-col justify-between min-h-[130px] ${statusBorder} ${
                    selectedTable?.id === tbl.id ? 'ring-2 ring-cyan-400' : ''
                  }`}
                >
                  {/* Top Bar: Table Number & Capacity */}
                  <div className="flex items-start justify-between w-full">
                    <span className="text-base font-bold font-mono text-white">
                      {tbl.tableNumber}
                    </span>
                    <span className="text-[10px] text-neutral-400 bg-neutral-950 px-1.5 py-0.5 rounded">
                      {tbl.capacity}p
                    </span>
                  </div>

                  {/* Middle Info */}
                  <div className="my-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider">
                      {tbl.status}
                    </div>
                    {tbl.status === 'Occupied' && (
                      <div className="text-[10px] text-neutral-300 truncate">
                        {activeOrder ? `Order #${activeOrder.orderNumber}` : 'Seated'}
                      </div>
                    )}
                  </div>

                  {/* Bottom: Waiter Assignment */}
                  <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[10px] text-neutral-400 w-full">
                    <span>{isAssignedToMe ? '★ Mine' : tbl.section}</span>
                    {activeOrder?.combinedStatus === 'READY' && (
                      <span className="text-emerald-400 font-bold animate-pulse">READY</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SELECTED TABLE ACTION DRAWER / PANEL */}
        {selectedTable && (
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-5 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold font-mono text-white">
                  Table {selectedTable.tableNumber}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-neutral-800 text-neutral-300">
                  Capacity: {selectedTable.capacity} Guests · {selectedTable.section}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                  selectedTable.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400' :
                  selectedTable.status === 'Occupied' ? 'bg-red-500/10 text-red-400' :
                  selectedTable.status === 'Cleaning' ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {selectedTable.status}
                </span>
              </div>

              <button
                onClick={() => setSelectedTable(null)}
                className="text-neutral-400 hover:text-white text-xs"
              >
                Close Drawer
              </button>
            </div>

            {/* Content for Selected Table */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              
              {/* Col 1: Active Order */}
              <div className="space-y-3">
                <h4 className="font-semibold text-neutral-300 uppercase tracking-wider text-[11px]">
                  Active Dining Order
                </h4>

                {(() => {
                  const tableOrder = relevantOrders.find(o => o.tableNumber === selectedTable.tableNumber && o.combinedStatus !== 'SERVED');

                  if (!tableOrder) {
                    return (
                      <div className="rounded-xl bg-neutral-950 p-4 border border-neutral-800 text-neutral-400 space-y-3">
                        <p>No active order on Table {selectedTable.tableNumber}.</p>
                        <button
                          onClick={() => {
                            setTargetTableNumber(selectedTable.tableNumber);
                            setShowOrderModal(true);
                          }}
                          className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold rounded-lg"
                        >
                          Place Order for Table
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="rounded-xl bg-neutral-950 p-4 border border-neutral-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">Order #{tableOrder.orderNumber}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tableOrder.combinedStatus === 'READY' ? 'bg-emerald-500/20 text-emerald-400' :
                          tableOrder.combinedStatus === 'PREPARING' ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {tableOrder.combinedStatus}
                        </span>
                      </div>

                      <div className="divide-y divide-neutral-800/80 max-h-48 overflow-y-auto pr-1">
                        {tableOrder.items.map(item => (
                          <div key={item.id} className="py-1.5 flex justify-between items-center text-[11px]">
                            <span>{item.quantity}× {item.name}</span>
                            <span className="font-mono-numbers text-neutral-400">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-neutral-800 flex justify-between text-xs">
                        <span className="text-neutral-400">Total with 5% GST:</span>
                        <strong className="text-white font-mono-numbers">₹{tableOrder.grandTotal}</strong>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          onClick={() => {
                            setTargetTableNumber(selectedTable.tableNumber);
                            setShowOrderModal(true);
                          }}
                          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg font-medium"
                        >
                          + Add Dishes
                        </button>

                        {tableOrder.combinedStatus === 'READY' && (
                          <button
                            onClick={() => markOrderServed(tableOrder.id)}
                            className="py-1.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold rounded-lg"
                          >
                            Mark Served
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Col 2: Bill Generation & Checkout Request */}
              <div className="space-y-3">
                <h4 className="font-semibold text-neutral-300 uppercase tracking-wider text-[11px]">
                  Bill & Settlement Lifecycle
                </h4>

                <div className="rounded-xl bg-neutral-950 p-4 border border-neutral-800 space-y-3">
                  <p className="text-neutral-400 text-[11px] leading-relaxed">
                    Once guests are ready to depart, generate an itemized GST bill and initiate checkout.
                  </p>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const tableOrder = relevantOrders.find(o => o.tableNumber === selectedTable.tableNumber);
                        if (tableOrder) {
                          setBillModalOrder(tableOrder);
                        } else {
                          showToast('No active bill to preview.', 'warning');
                        }
                      }}
                      className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg flex items-center justify-center gap-1.5 font-medium"
                    >
                      <Receipt className="h-4 w-4 text-amber-400" />
                      <span>Generate Itemized Bill</span>
                    </button>

                    {selectedTable.status === 'Occupied' && (
                      <button
                        onClick={() => requestTableCheckout(restaurant.id, selectedTable.tableNumber)}
                        className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold rounded-lg transition-colors"
                      >
                        Settle & Mark for Cleaning
                      </button>
                    )}

                    {selectedTable.status === 'Cleaning' && (
                      <button
                        onClick={() => completeTableCleaning(restaurant.id, selectedTable.tableNumber)}
                        className="w-full py-2 bg-blue-500 hover:bg-blue-400 text-white font-bold rounded-lg transition-colors shadow-sm"
                      >
                        Sanitization Complete (Release Table)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Col 3: Service Requests for Table */}
              <div className="space-y-3">
                <h4 className="font-semibold text-neutral-300 uppercase tracking-wider text-[11px]">
                  Floor Assistance Log
                </h4>

                <div className="rounded-xl bg-neutral-950 p-4 border border-neutral-800 space-y-3">
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {serviceRequests.filter(sr => sr.tableNumber === selectedTable.tableNumber).map(sr => (
                      <div key={sr.id} className="p-2 rounded bg-neutral-900 border border-neutral-800 flex items-center justify-between text-[11px]">
                        <div>
                          <div className="font-semibold text-white">{sr.requestType}</div>
                          <div className="text-neutral-500 text-[10px]">{sr.details || 'Customer requested assistance'}</div>
                        </div>
                        {sr.status !== 'COMPLETED' ? (
                          <button
                            onClick={() => updateServiceRequestStatus(sr.id, 'COMPLETED')}
                            className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold"
                          >
                            Done
                          </button>
                        ) : (
                          <span className="text-emerald-400 text-[10px]">Resolved</span>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setServiceReqTable(selectedTable.tableNumber);
                      setShowServiceModal(true);
                    }}
                    className="w-full py-1.5 rounded-lg border border-neutral-800 text-neutral-300 hover:text-white"
                  >
                    + Add Water / Cutlery Request
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* NEW ORDER / ADD DISH MODAL */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Utensils className="h-5 w-5 text-cyan-400" />
                <span>Take Table Order — Table {targetTableNumber}</span>
              </h3>
              <button onClick={() => setShowOrderModal(false)} className="text-neutral-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitNewOrder} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold">Table</label>
                  <select
                    value={targetTableNumber}
                    onChange={e => setTargetTableNumber(e.target.value)}
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  >
                    {restaurant.tables.map(t => (
                      <option key={t.id} value={t.tableNumber}>Table {t.tableNumber} ({t.capacity}p)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold">Customer / Party Name</label>
                  <input
                    type="text"
                    value={orderCustomerName}
                    onChange={e => setOrderCustomerName(e.target.value)}
                    placeholder="e.g. Snehith Vuppula"
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 uppercase font-semibold">Party Size</label>
                  <select
                    value={orderPartySize}
                    onChange={e => setOrderPartySize(Number(e.target.value))}
                    className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map(n => (
                      <option key={n} value={n}>{n} Guests</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Menu Selector Grid */}
              <div className="space-y-2">
                <label className="text-[11px] text-neutral-400 uppercase font-semibold">
                  Tap Dishes to Add to Order
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1 bg-neutral-950 rounded-xl border border-neutral-800">
                  {restaurant.menu.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAddDishToSelection(item)}
                      className="p-2.5 rounded-lg border border-neutral-800 bg-neutral-900/60 hover:border-cyan-500/50 hover:bg-neutral-900 text-left transition-colors"
                    >
                      <div className="font-semibold text-white truncate">{item.name}</div>
                      <div className="text-[11px] text-neutral-400 font-mono-numbers">₹{item.price} · {item.category}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Dishes Summary */}
              {selectedDishes.length > 0 && (
                <div className="space-y-2 rounded-xl bg-neutral-950 p-3 border border-neutral-800">
                  <div className="text-[11px] font-semibold text-cyan-400 uppercase">
                    Order Items ({selectedDishes.length}):
                  </div>
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {selectedDishes.map(dish => (
                      <div key={dish.menuItemId} className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-white font-medium">{dish.quantity}× {dish.name}</span>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Special instruction (e.g. less spice)"
                            value={dish.customizations}
                            onChange={e => {
                              const val = e.target.value;
                              setSelectedDishes(dList =>
                                dList.map(d => d.menuItemId === dish.menuItemId ? { ...d, customizations: val } : d)
                              );
                            }}
                            className="bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded text-[11px] text-white w-48"
                          />
                          <span className="font-mono text-neutral-300">₹{dish.price * dish.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDishFromSelection(dish.menuItemId)}
                            className="text-neutral-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={selectedDishes.length === 0}
                  className="px-5 py-2 rounded-lg bg-cyan-400 text-neutral-950 font-bold hover:bg-cyan-300 disabled:opacity-40"
                >
                  Send to Kitchen Stations
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ITEMIZED GST BILL MODAL */}
      {billModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4">
            <div className="text-center pb-3 border-b border-neutral-800">
              <h3 className="text-lg font-bold text-white font-serif-display">{restaurant.name}</h3>
              <p className="text-[11px] text-neutral-400">{restaurant.address}</p>
              <div className="mt-2 text-xs font-mono font-bold text-amber-400">
                TAX INVOICE — Order #{billModalOrder.orderNumber}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400 text-[11px]">
                <span>Table: <strong>{billModalOrder.tableNumber}</strong></span>
                <span>Date: {new Date(billModalOrder.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-neutral-400 text-[11px]">
                <span>Customer: {billModalOrder.customerName}</span>
                <span>Server: {billModalOrder.waiterName}</span>
              </div>

              <div className="border-t border-b border-neutral-800 py-2.5 my-2 space-y-1.5 font-mono">
                {billModalOrder.items.map(item => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.quantity} × {item.name}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-right text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal:</span>
                  <span className="font-mono">₹{billModalOrder.totalAmount}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>CGST (2.5%):</span>
                  <span className="font-mono">₹{Math.round(billModalOrder.taxesAmount / 2 * 100) / 100}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>SGST (2.5%):</span>
                  <span className="font-mono">₹{Math.round(billModalOrder.taxesAmount / 2 * 100) / 100}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-neutral-800">
                  <span>Grand Total:</span>
                  <span className="font-mono text-amber-400">₹{billModalOrder.grandTotal}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                onClick={() => setBillModalOrder(null)}
                className="w-full py-2 bg-neutral-800 text-neutral-300 rounded-lg text-xs"
              >
                Close Bill Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SERVICE REQUEST MODAL */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-800 bg-neutral-900 p-5 space-y-4">
            <h4 className="text-base font-bold text-white">Log Floor Service Request</h4>

            <form onSubmit={handleCreateServiceRequestSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] text-neutral-400 uppercase">Target Table</label>
                <select
                  value={serviceReqTable}
                  onChange={e => setServiceReqTable(e.target.value)}
                  required
                  className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                >
                  <option value="">Select Table...</option>
                  {restaurant.tables.map(t => (
                    <option key={t.id} value={t.tableNumber}>Table {t.tableNumber}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 uppercase">Request Type</label>
                <select
                  value={serviceReqType}
                  onChange={e => setServiceReqType(e.target.value as any)}
                  className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                >
                  <option value="Water">Drinking Water</option>
                  <option value="Extra Cutlery & Plates">Extra Cutlery & Plates</option>
                  <option value="Menu Assistance">Menu Assistance</option>
                  <option value="Bill Request">Bill Request</option>
                  <option value="General Assistance">General Assistance</option>
                  <option value="Table Cleaning Request">Table Cleaning</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 uppercase">Notes (Optional)</label>
                <input
                  type="text"
                  value={serviceReqNote}
                  onChange={e => setServiceReqNote(e.target.value)}
                  placeholder="e.g. Warm water with lemon"
                  className="w-full mt-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-neutral-800 text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-cyan-400 text-neutral-950 font-bold"
                >
                  Submit Call
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
