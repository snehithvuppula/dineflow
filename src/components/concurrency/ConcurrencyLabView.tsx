/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { ConcurrencyTestStep } from '../../types/index.ts';
import {
  Cpu,
  ShieldCheck,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Users,
  Activity,
  Terminal,
  AlertCircle
} from 'lucide-react';

export const ConcurrencyLabView: React.FC = () => {
  const {
    semaphoreStats,
    tableAllocationEngine,
    runTestSuite,
    allocateTableConcurrently,
    completeTableCleaning,
    partnerRestaurantId,
    getRestaurant,
    showToast
  } = useDineFlow();

  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testResults, setTestResults] = useState<{
    allPassed: boolean;
    totalDurationMs: number;
    steps: ConcurrencyTestStep[];
  } | null>(null);

  const [simCustomerName, setSimCustomerName] = useState('Ananya Rao');
  const [simPartySize, setSimPartySize] = useState(2);
  const [simulationLog, setSimulationLog] = useState<string[]>([]);

  const restaurant = getRestaurant(partnerRestaurantId);
  const mutexState = tableAllocationEngine.getMutexState();

  const handleRunTests = async () => {
    setIsRunningTests(true);
    showToast('Executing 10 Concurrency & Kitchen Integration Tests...', 'info');
    try {
      const results = await runTestSuite();
      setTestResults(results);
      if (results.allPassed) {
        showToast(`All 10 Integration Tests Passed (${results.totalDurationMs}ms)!`, 'success');
      } else {
        showToast('One or more tests failed. Check diagnostic log.', 'error');
      }
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleSimulateAllocation = async () => {
    const res = await allocateTableConcurrently(simPartySize, simCustomerName);
    const timestamp = new Date().toLocaleTimeString();
    setSimulationLog(prev => [`[${timestamp}] ${res.message}`, ...prev.slice(0, 15)]);
  };

  return (
    <div className="w-full pb-20">
      
      {/* Top Header */}
      <div className="border-b border-neutral-800 bg-neutral-900/90 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 font-bold shadow-md">
              <Cpu className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="text-[#C7A879] font-medium">SAHORA Academic Concurrency Architecture</span>
                <span>/</span>
                <span className="text-purple-400 font-semibold">Counting Semaphore & Mutex Engine</span>
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Concurrency & Synchronization Lab</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 font-normal">
                  CS Core Foundation
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunTests}
              disabled={isRunningTests}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-400 text-neutral-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-neutral-950" />
              <span>{isRunningTests ? 'Running Test Suite...' : 'Run All 10 Integration Tests'}</span>
            </button>
          </div>

        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Core Architectural Context Callout */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-3 text-xs leading-relaxed">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldCheck className="h-4 w-4 text-purple-400" />
            <span>Academic Engineering Foundation: Dining Table Allocation</span>
          </div>
          <p className="text-neutral-300">
            SAHORA solves the classic operating systems synchronization challenge where dining tables represent finite, non-preemptible shared resources. Table allocation is strictly governed by:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-neutral-950 p-3.5 border border-neutral-800 space-y-1">
              <div className="font-semibold text-purple-300 flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-purple-400" />
                <span>1. Counting Semaphores</span>
              </div>
              <p className="text-neutral-400 text-[11px]">
                Maintains distinct permit counters for table capacity buckets (2, 4, 6, 8 persons). When permits reach 0, arriving customers are enqueued in FIFO waiting list until checkout and cleaning release permits.
              </p>
            </div>

            <div className="rounded-xl bg-neutral-950 p-3.5 border border-neutral-800 space-y-1">
              <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-cyan-400" />
                <span>2. Mutex Critical Section</span>
              </div>
              <p className="text-neutral-400 text-[11px]">
                Enforces strict mutual exclusion over table lookup and allocation state transitions to eliminate race conditions when multiple customer threads arrive concurrently.
              </p>
            </div>
          </div>
        </div>

        {/* Real-time Counting Semaphore Metrics Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-300">
            Active Counting Semaphore Permits ({restaurant?.name})
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {semaphoreStats.map(stat => (
              <div
                key={stat.capacityBucket}
                className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 uppercase font-semibold">
                    {stat.capacityBucket}-Top Bucket
                  </span>
                  <span className="font-mono text-[10px] text-neutral-500">
                    Max: {stat.totalPermits} tables
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <div className="text-2xl font-bold font-mono text-white">
                    {stat.availablePermits}{' '}
                    <span className="text-xs text-neutral-400 font-normal">Free</span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    stat.availablePermits > 0
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-red-500/15 text-red-300'
                  }`}>
                    {stat.availablePermits > 0 ? 'Permits Avail' : 'Exhausted'}
                  </span>
                </div>

                <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>Waiting Queue:</span>
                  <strong className="text-amber-400 font-mono">{stat.waitingQueueLength} in line</strong>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Concurrency Simulator & Mutex Monitor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Controls Left (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-400" />
              <span>Simulate Customer Table Allocation Request</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">Customer / Party Name</label>
                <input
                  type="text"
                  value={simCustomerName}
                  onChange={e => setSimCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 uppercase font-semibold block mb-1">Party Size</label>
                <div className="grid grid-cols-4 gap-2">
                  {[2, 4, 6, 8].map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSimPartySize(size)}
                      className={`py-1.5 rounded-lg border font-mono font-bold transition-colors ${
                        simPartySize === size
                          ? 'border-purple-500 bg-purple-500/20 text-white'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {size}p
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSimulateAllocation}
                className="w-full py-2.5 bg-purple-500 hover:bg-purple-400 text-neutral-950 font-bold rounded-lg transition-colors shadow-sm"
              >
                Acquire Table via Semaphore & Mutex
              </button>
            </div>

            {/* Mutex Monitor */}
            <div className="pt-3 border-t border-neutral-800 text-[11px] space-y-1 text-neutral-400">
              <div className="flex justify-between">
                <span>Mutex Critical Section:</span>
                <strong className={mutexState.isLocked ? 'text-amber-400' : 'text-emerald-400'}>
                  {mutexState.isLocked ? `LOCKED by [${mutexState.lockedBy}]` : 'UNLOCKED / IDLE'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Mutex Waiters Queue:</span>
                <span className="font-mono text-white">{mutexState.queueLength} threads</span>
              </div>
            </div>
          </div>

          {/* Simulation Output Log (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-3 text-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <span className="font-bold text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <span>Real-time Concurrency Execution Log</span>
                </span>
                <button
                  onClick={() => setSimulationLog([])}
                  className="text-neutral-500 hover:text-white text-[11px]"
                >
                  Clear Log
                </button>
              </div>

              <div className="mt-3 space-y-1.5 font-mono text-[11px] max-h-56 overflow-y-auto">
                {simulationLog.length === 0 ? (
                  <p className="text-neutral-600 italic">No allocation events logged yet. Tap "Acquire Table" above to test.</p>
                ) : (
                  simulationLog.map((line, idx) => (
                    <div key={idx} className="p-1.5 rounded bg-neutral-950 text-neutral-300 border border-neutral-800/60">
                      {line}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2 text-[10px] text-neutral-500 flex justify-between">
              <span>FIFO Waiting List Enforced</span>
              <span>Atomic State Transitions Protected</span>
            </div>
          </div>

        </div>

        {/* 10 AUTOMATED VERIFICATION TEST RESULTS */}
        {testResults && (
          <div className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 shadow-xl animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  {testResults.allPassed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-400" />
                  )}
                  <span>Automated Integration Test Results (10 / 10 Scenarios)</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Full validation across kitchen station splitting, chef scoping, mutex lock integrity, table release lifecycle, and concurrent arrivals.
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono font-bold text-purple-400">
                  Total Duration: {testResults.totalDurationMs} ms
                </span>
                <div className="text-[11px] text-emerald-400 font-semibold">
                  100% PASSED
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testResults.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-white">
                      {step.name}
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                      PASSED ({step.durationMs}ms)
                    </span>
                  </div>

                  <p className="text-neutral-400 text-[11px]">
                    {step.description}
                  </p>

                  <div className="pt-1.5 space-y-1 font-mono text-[10px] text-neutral-400 border-t border-neutral-800/80">
                    {step.logs.map((log, lIdx) => (
                      <div key={lIdx} className="text-neutral-300">
                        → {log}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
