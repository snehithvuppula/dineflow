/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { KitchenTask, KitchenTaskStatus, TaskPriority } from '../../types/index.ts';
import {
  ChefHat,
  Flame,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Play,
  Check,
  Pause,
  XCircle,
  Filter,
  RefreshCw,
  Bell,
  UtensilsCrossed,
  Info,
  Layers,
  Sparkles,
  ShieldAlert,
  SlidersHorizontal,
  Timer
} from 'lucide-react';

export const ChefDashboardView: React.FC = () => {
  const {
    kitchenStations,
    chefs,
    kitchenTasks,
    activeChefId,
    setActiveChefId,
    acceptKitchenTask,
    startPreparingKitchenTask,
    markKitchenTaskReady,
    reportKitchenTaskDelay,
    reportKitchenItemUnavailable,
    partnerRestaurantId,
    getRestaurant,
    showToast
  } = useDineFlow();

  const [filterStationId, setFilterStationId] = useState<string>('auto'); // 'auto' = assigned station, 'all' = head chef mode
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [activeSection, setActiveSection] = useState<'all' | 'pending' | 'preparing' | 'ready' | 'delayed'>('all');

  // Delay Modal State
  const [delayTaskId, setDelayTaskId] = useState<string | null>(null);
  const [delayReason, setDelayReason] = useState<string>('High pan load / peak dining rush');
  const [customDelayText, setCustomDelayText] = useState<string>('');

  // Unavailable Modal State
  const [unavailableTaskId, setUnavailableTaskId] = useState<string | null>(null);
  const [unavailableReason, setUnavailableReason] = useState<string>('Stock depleted / ingredients exhausted');

  const currentChef = chefs.find(c => c.id === activeChefId) || chefs[0];
  const currentStation = kitchenStations.find(s => s.id === currentChef?.assignedStationId);
  const restaurant = getRestaurant(partnerRestaurantId);

  // Effective station filter
  const effectiveStationId = filterStationId === 'auto' ? currentChef?.assignedStationId : (filterStationId === 'all' ? null : filterStationId);

  // Filter tasks for active view
  const scopedTasks = useMemo(() => {
    return kitchenTasks.filter(t => {
      const matchRestaurant = t.restaurantId === partnerRestaurantId;
      const matchStation = effectiveStationId ? t.stationId === effectiveStationId : true;
      const matchPriority = selectedPriority === 'All' ? true : t.priority === selectedPriority;
      return matchRestaurant && matchStation && matchPriority;
    });
  }, [kitchenTasks, partnerRestaurantId, effectiveStationId, selectedPriority]);

  // Task Category Buckets
  const incomingTasks = scopedTasks.filter(t => t.status === 'PENDING');
  const acceptedTasks = scopedTasks.filter(t => t.status === 'ACCEPTED');
  const preparingTasks = scopedTasks.filter(t => t.status === 'PREPARING');
  const readyTasks = scopedTasks.filter(t => t.status === 'READY');
  const delayedTasks = scopedTasks.filter(t => t.status === 'DELAYED');
  const unavailableTasks = scopedTasks.filter(t => t.status === 'UNAVAILABLE');

  // Calculations for KPI Cards
  const avgPrepDurationMinutes = useMemo(() => {
    const completedWithTime = scopedTasks.filter(t => t.status === 'READY' && t.estimatedPrepMinutes);
    if (completedWithTime.length === 0) return 14;
    const sum = completedWithTime.reduce((acc, t) => acc + t.estimatedPrepMinutes, 0);
    return Math.round(sum / completedWithTime.length);
  }, [scopedTasks]);

  const handleConfirmDelay = () => {
    if (!delayTaskId) return;
    const finalReason = customDelayText.trim() ? `${delayReason}: ${customDelayText}` : delayReason;
    reportKitchenTaskDelay(delayTaskId, finalReason);
    setDelayTaskId(null);
    setCustomDelayText('');
  };

  const handleConfirmUnavailable = () => {
    if (!unavailableTaskId) return;
    reportKitchenItemUnavailable(unavailableTaskId, unavailableReason);
    setUnavailableTaskId(null);
  };

  return (
    <div className="w-full pb-20">
      
      {/* Top Header Bar */}
      <div className="border-b border-neutral-800 bg-neutral-900/90 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold shadow-md">
              <ChefHat className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="text-[#C7A879] font-medium">SAHORA Smart Kitchen</span>
                <span>/</span>
                <span className="text-white font-medium">{restaurant?.name || 'Aroma Fine Dine'}</span>
                <span>/</span>
                <span className="text-[#C7A879] font-semibold">{currentStation?.name || 'All Kitchen Stations'}</span>
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Kitchen Display System (KDS)</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-normal">
                  Live Sync
                </span>
              </h1>
            </div>
          </div>

          {/* Chef Account & Station Switcher for Demo & Shift Changes */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800">
              <span className="text-neutral-400">Chef:</span>
              <select
                value={activeChefId}
                onChange={e => {
                  setActiveChefId(e.target.value);
                  setFilterStationId('auto');
                  showToast(`Switched active chef profile`, 'info');
                }}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                {chefs.map(c => {
                  const station = kitchenStations.find(s => s.id === c.assignedStationId);
                  return (
                    <option key={c.id} value={c.id} className="bg-neutral-900 text-white">
                      {c.name} — ({station?.name || 'Floating'})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800">
              <span className="text-neutral-400">Station Filter:</span>
              <select
                value={filterStationId}
                onChange={e => setFilterStationId(e.target.value)}
                className="bg-transparent text-amber-400 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="auto" className="bg-neutral-900 text-white">
                  My Station ({currentStation?.name || 'None'})
                </option>
                <option value="all" className="bg-neutral-900 text-white">
                  Head Chef (All Stations View)
                </option>
                {kitchenStations.map(s => (
                  <option key={s.id} value={s.id} className="bg-neutral-900 text-white">
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Main Chef Workspace Viewport */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Workload Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          <button
            onClick={() => setActiveSection('all')}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeSection === 'all'
                ? 'border-neutral-500 bg-neutral-900 shadow-md'
                : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
            }`}
          >
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">Total Station Tasks</span>
            <div className="text-2xl font-bold font-mono text-white mt-1">{scopedTasks.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Active order split items</div>
          </button>

          <button
            onClick={() => setActiveSection('pending')}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeSection === 'pending'
                ? 'border-amber-500 bg-amber-950/20 shadow-md'
                : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider">Incoming</span>
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{incomingTasks.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Awaiting chef acceptance</div>
          </button>

          <button
            onClick={() => setActiveSection('preparing')}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeSection === 'preparing'
                ? 'border-blue-500 bg-blue-950/20 shadow-md'
                : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider">On Fire / Wok</span>
              <Flame className="h-3.5 w-3.5 text-blue-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-blue-400 mt-1">{preparingTasks.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Currently cooking</div>
          </button>

          <button
            onClick={() => setActiveSection('ready')}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeSection === 'ready'
                ? 'border-emerald-500 bg-emerald-950/20 shadow-md'
                : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider">Ready at Pass</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{readyTasks.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Awaiting waiter pickup</div>
          </button>

          <button
            onClick={() => setActiveSection('delayed')}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeSection === 'delayed'
                ? 'border-red-500 bg-red-950/20 shadow-md'
                : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider">Delayed / Alert</span>
              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-red-400 mt-1">{delayedTasks.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Floor informed</div>
          </button>

          <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-900/60">
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">Average Prep Pace</span>
            <div className="text-2xl font-bold font-mono text-white mt-1">~{avgPrepDurationMinutes} <span className="text-xs font-normal text-neutral-400">min</span></div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Target $\le$ 20 min</div>
          </div>

        </div>

        {/* Station Notice Banner */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-neutral-300">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>Station Scope:</strong> {effectiveStationId ? `Displaying tasks strictly assigned to "${currentStation?.name || 'Selected Station'}". Other kitchen stations are isolated.` : 'Showing aggregate view across all kitchen stations.'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-neutral-400">Priority Filter:</span>
            {(['All', 'High', 'Normal'] as const).map(p => (
              <button
                key={p}
                onClick={() => setSelectedPriority(p)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  selectedPriority === p
                    ? 'bg-amber-400 text-neutral-950 font-bold'
                    : 'bg-neutral-800 text-neutral-300 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Task Cards Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white tracking-tight">
              Active Kitchen Preparation Queue ({scopedTasks.length})
            </h2>
            <span className="text-xs text-neutral-400">
              Auto-updating FIFO execution
            </span>
          </div>

          {scopedTasks.length === 0 ? (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-12 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h3 className="text-base font-bold text-white">All Clear! No Pending Tasks for this Station</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                All order items assigned to your station have been prepared and delivered to the pass. Incoming customer orders will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {scopedTasks.map(task => {
                let statusBadgeClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
                if (task.status === 'ACCEPTED') statusBadgeClass = 'bg-blue-500/15 text-blue-300 border-blue-500/30';
                if (task.status === 'PREPARING') statusBadgeClass = 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
                if (task.status === 'READY') statusBadgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
                if (task.status === 'DELAYED') statusBadgeClass = 'bg-orange-500/20 text-orange-300 border-orange-500/40';
                if (task.status === 'UNAVAILABLE') statusBadgeClass = 'bg-red-500/20 text-red-300 border-red-500/40';

                return (
                  <div
                    key={task.id}
                    className={`flex flex-col justify-between rounded-xl border bg-neutral-900/80 p-5 space-y-4 transition-all ${
                      task.status === 'READY'
                        ? 'border-emerald-500/40 bg-emerald-950/10'
                        : task.status === 'DELAYED'
                        ? 'border-red-500/40 bg-red-950/10'
                        : 'border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div>
                      {/* Top Row: Order ID, Table Number, Priority */}
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-neutral-800">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold font-mono text-white">
                              {task.orderId}
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-neutral-800 text-amber-400">
                              Table {task.tableNumber}
                            </span>
                          </div>
                          <div className="text-[11px] text-neutral-400 mt-0.5">
                            Station: <strong className="text-neutral-200">{task.stationName}</strong>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusBadgeClass}`}>
                            {task.status}
                          </span>
                          {task.priority === 'High' && (
                            <span className="text-[10px] font-semibold text-red-400 bg-red-500/10 px-1.5 py-0.2 rounded border border-red-500/30">
                              HIGH PRIORITY
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dish Name & Quantity */}
                      <div className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-lg font-bold text-white tracking-tight">
                            <span className="text-amber-400 font-mono font-bold mr-1.5">{task.quantity}×</span>
                            {task.dishName}
                          </h3>
                        </div>

                        {task.customizations && (
                          <div className="mt-2 text-xs text-amber-300 bg-amber-950/30 border border-amber-800/40 rounded-lg p-2 leading-relaxed">
                            <strong>Note:</strong> {task.customizations}
                          </div>
                        )}

                        {task.delayReason && (
                          <div className="mt-2 text-xs text-red-300 bg-red-950/30 border border-red-800/40 rounded-lg p-2 leading-relaxed">
                            <strong>Delay Reason:</strong> {task.delayReason}
                          </div>
                        )}

                        {task.unavailableReason && (
                          <div className="mt-2 text-xs text-red-400 bg-red-950/40 border border-red-800/60 rounded-lg p-2 leading-relaxed">
                            <strong>Item Unavailable:</strong> {task.unavailableReason}
                          </div>
                        )}
                      </div>

                      {/* Timestamps & Assigned Chef */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-400 bg-neutral-950/60 p-2.5 rounded-lg border border-neutral-800/60">
                        <div>
                          <span className="text-[10px] text-neutral-500 uppercase block">Received</span>
                          <span className="text-neutral-300 font-mono-numbers">
                            {new Date(task.orderReceivedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-500 uppercase block">Est. Prep</span>
                          <span className="text-neutral-300 font-mono-numbers">~{task.estimatedPrepMinutes} mins</span>
                        </div>
                        {task.assignedChefName && (
                          <div className="col-span-2 pt-1 border-t border-neutral-800/80">
                            <span className="text-[10px] text-neutral-500 block">Assigned Chef:</span>
                            <span className="text-white font-medium">{task.assignedChefName}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons for Chef Lifecycle */}
                    <div className="pt-3 border-t border-neutral-800 space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                        
                        {task.status === 'PENDING' && (
                          <button
                            onClick={() => acceptKitchenTask(task.id, currentChef.id)}
                            className="col-span-2 py-2.5 bg-amber-400 hover:bg-amber-300 text-neutral-950 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
                          >
                            <Check className="h-4 w-4" />
                            <span>Accept Task</span>
                          </button>
                        )}

                        {task.status === 'ACCEPTED' && (
                          <button
                            onClick={() => startPreparingKitchenTask(task.id)}
                            className="col-span-2 py-2.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
                          >
                            <Play className="h-4 w-4" />
                            <span>Start Preparing</span>
                          </button>
                        )}

                        {task.status === 'PREPARING' && (
                          <button
                            onClick={() => markKitchenTaskReady(task.id)}
                            className="col-span-2 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Mark Ready for Pickup</span>
                          </button>
                        )}

                        {task.status === 'READY' && (
                          <div className="col-span-2 py-2 text-center text-xs font-bold text-emerald-400 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                            Waiting for Waiter Collection
                          </div>
                        )}

                      </div>

                      {/* Secondary Actions: Report Delay or Report Item Unavailable */}
                      {task.status !== 'READY' && (
                        <div className="flex items-center justify-between text-[11px] pt-1">
                          <button
                            onClick={() => setDelayTaskId(task.id)}
                            className="text-neutral-400 hover:text-amber-400 transition-colors"
                          >
                            Report Delay
                          </button>
                          <button
                            onClick={() => setUnavailableTaskId(task.id)}
                            className="text-neutral-500 hover:text-red-400 transition-colors"
                          >
                            Item Unavailable
                          </button>
                        </div>
                      )}

                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Delay Modal */}
      {delayTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-400" />
              <span>Report Kitchen Preparation Delay</span>
            </h3>

            <p className="text-xs text-neutral-300">
              Floor staff and waiters will be notified of this delay for customer transparency.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">Preset Reason</label>
                <select
                  value={delayReason}
                  onChange={e => setDelayReason(e.target.value)}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white focus:border-amber-500"
                >
                  <option value="High pan load / peak dining rush">High pan load / peak dining rush</option>
                  <option value="Waiting for fresh tandoor charcoal temperature">Waiting for fresh tandoor charcoal temperature</option>
                  <option value="Fresh dough proofing in progress">Fresh dough proofing in progress</option>
                  <option value="Simmering reduction takes extra 5-7 minutes">Simmering reduction takes extra 5-7 minutes</option>
                  <option value="Special customized marinade required">Special customized marinade required</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">Additional Details (Optional)</label>
                <input
                  type="text"
                  value={customDelayText}
                  onChange={e => setCustomDelayText(e.target.value)}
                  placeholder="e.g. Expecting ~6 min additional time"
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setDelayTaskId(null)}
                className="px-3.5 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelay}
                className="px-4 py-1.5 rounded-lg bg-amber-400 text-neutral-950 font-bold text-xs"
              >
                Broadcast Delay Notice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unavailable Modal */}
      {unavailableTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-800/60 bg-neutral-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-red-400 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <span>Flag Dish as Unavailable</span>
            </h3>

            <p className="text-xs text-neutral-300">
              Notifies the floor manager and waiter immediately to offer alternative options to Table diners.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">Reason</label>
                <select
                  value={unavailableReason}
                  onChange={e => setUnavailableReason(e.target.value)}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white"
                >
                  <option value="Key ingredient stock exhausted">Key ingredient stock exhausted</option>
                  <option value="Batch quality test failed">Batch quality test failed</option>
                  <option value="Equipment maintenance at station">Equipment maintenance at station</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setUnavailableTaskId(null)}
                className="px-3.5 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUnavailable}
                className="px-4 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold text-xs"
              >
                Confirm Unavailable
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
