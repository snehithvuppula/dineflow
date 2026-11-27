/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useDineFlow, AppView } from '../../context/DineFlowContext.tsx';
import { SahoraLogo } from '../brand/SahoraLogo.tsx';
import { SAHORA_BRAND } from '../../config/brand.ts';
import { 
  Sparkles, 
  Wallet, 
  CalendarDays, 
  User, 
  Building2, 
  ShieldCheck, 
  ChefHat, 
  UserCheck, 
  Cpu, 
  BellRing,
  Flame,
  ChevronDown
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    currentView, 
    setCurrentView, 
    reservations, 
    queueTokens,
    kitchenTasks,
    serviceRequests,
    currentRole,
    setCurrentRole
  } = useDineFlow();

  const [showRoleMenu, setShowRoleMenu] = React.useState(false);

  const activeReservationsCount = reservations.filter(r => r.status === 'Confirmed').length;
  const activeQueueCount = queueTokens.filter(q => q.status === 'Waiting' || q.status === 'Called').length;
  
  // Real-time operations badges
  const readyTasksCount = kitchenTasks.filter(t => t.status === 'READY').length;
  const pendingRequestsCount = serviceRequests.filter(s => s.status === 'PENDING').length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#C7A879]/20 bg-[#191E1B]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        
        {/* Zone 1: Official SAHORA Brandmark */}
        <button
          onClick={() => setCurrentView('home')}
          className="group flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A879] rounded-md shrink-0"
          title="SAHORA — Where Hospitality Meets Intelligence"
        >
          <SahoraLogo size="sm" showTagline />
        </button>

        {/* Zone 2: Concise text navigation links */}
        <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-neutral-300">
          <button
            onClick={() => setCurrentView('explore')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'explore' ? 'text-amber-400 font-semibold' : ''
            }`}
          >
            Explore
          </button>

          <button
            onClick={() => setCurrentView('moodbite')}
            className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors hover:text-white ${
              currentView === 'moodbite' ? 'text-amber-400 font-semibold' : ''
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            MoodBite
          </button>

          <button
            onClick={() => setCurrentView('budget')}
            className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors hover:text-white ${
              currentView === 'budget' ? 'text-amber-400 font-semibold' : ''
            }`}
          >
            <Wallet className="h-3.5 w-3.5 text-amber-400" />
            Budget Planner
          </button>

          <button
            onClick={() => setCurrentView('reservations')}
            className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors hover:text-white ${
              currentView === 'reservations' ? 'text-amber-400 font-semibold' : ''
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Reservations
            {(activeReservationsCount > 0 || activeQueueCount > 0) && (
              <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-neutral-950">
                {activeReservationsCount + activeQueueCount}
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: Operations Navigation & Role Portal Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Operations Hub: Chef KDS + Floor Waiter + Partner + Concurrency */}
          <div className="hidden md:flex items-center gap-1 p-1 bg-[#191E1B] border border-[#C7A879]/25 rounded-lg shadow-xs">
            
            {/* Chef Smart Kitchen */}
            <button
              onClick={() => {
                setCurrentRole('chef');
                setCurrentView('chef-dashboard');
              }}
              title="SAHORA Smart Kitchen - Chef KDS"
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                currentView === 'chef-dashboard'
                  ? 'bg-[#C7A879]/20 text-[#DFCAA7] border border-[#C7A879]/40'
                  : 'text-neutral-400 hover:text-[#EEE6D9]'
              }`}
            >
              <ChefHat className="h-3.5 w-3.5 text-[#C7A879]" />
              <span>Chef KDS</span>
              {readyTasksCount > 0 && (
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" title={`${readyTasksCount} order ready`} />
              )}
            </button>

            {/* Waiter Floor Operations */}
            <button
              onClick={() => {
                setCurrentRole('waiter');
                setCurrentView('waiter-dashboard');
              }}
              title="SAHORA Floor Operations - Waiter Dashboard"
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                currentView === 'waiter-dashboard'
                  ? 'bg-[#C7A879]/20 text-[#DFCAA7] border border-[#C7A879]/40'
                  : 'text-neutral-400 hover:text-[#EEE6D9]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5 text-[#C7A879]" />
              <span>Floor Waiter</span>
              {pendingRequestsCount > 0 && (
                <span className="flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                  {pendingRequestsCount}
                </span>
              )}
            </button>

            {/* Partner SaaS */}
            <button
              onClick={() => {
                setCurrentRole('manager');
                setCurrentView('partner-dashboard');
              }}
              title="SAHORA Partner Portal — Operations Management"
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                currentView === 'partner-dashboard'
                  ? 'bg-[#C7A879]/20 text-[#DFCAA7] border border-[#C7A879]/40'
                  : 'text-neutral-400 hover:text-[#EEE6D9]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5 text-neutral-300" />
              <span>Partner</span>
            </button>

            {/* Academic Concurrency Lab */}
            <button
              onClick={() => setCurrentView('concurrency-lab')}
              title="SAHORA Concurrency Architecture & 10 Verification Tests"
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                currentView === 'concurrency-lab'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-neutral-400 hover:text-[#EEE6D9]'
              }`}
            >
              <Cpu className="h-3.5 w-3.5 text-indigo-400" />
              <span>Concurrency Lab</span>
            </button>

            {/* Platform Admin */}
            <button
              onClick={() => {
                setCurrentRole('admin');
                setCurrentView('admin-dashboard');
              }}
              title="SAHORA Platform Administration Console"
              className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1 ${
                currentView === 'admin-dashboard'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-neutral-400 hover:text-[#EEE6D9]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="sr-only lg:not-sr-only">Admin</span>
            </button>
          </div>

          {/* Quick Role Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#191E1B] hover:bg-[#212723] border border-[#C7A879]/30 rounded-lg text-xs font-medium text-[#EEE6D9] transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-[#C7A879]" />
              <span className="capitalize">{currentRole}</span>
              <ChevronDown className="h-3 w-3 text-neutral-400" />
            </button>

            {showRoleMenu && (
              <div 
                className="absolute right-0 mt-2 w-52 rounded-xl bg-[#191E1B] border border-[#C7A879]/30 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                onMouseLeave={() => setShowRoleMenu(false)}
              >
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C7A879]">
                  Switch SAHORA Persona
                </div>
                {[
                  { role: 'customer' as const, label: 'Guest / Discerning Diner', view: 'home' as const, icon: User },
                  { role: 'chef' as const, label: 'Chef (KDS Screen)', view: 'chef-dashboard' as const, icon: ChefHat },
                  { role: 'waiter' as const, label: 'Floor Captain / Waiter', view: 'waiter-dashboard' as const, icon: UserCheck },
                  { role: 'manager' as const, label: 'Restaurant Partner', view: 'partner-dashboard' as const, icon: Building2 },
                  { role: 'admin' as const, label: 'Platform Administration', view: 'admin-dashboard' as const, icon: ShieldCheck }
                ].map(item => {
                  const Icon = item.icon;
                  const isSelected = currentRole === item.role;
                  return (
                    <button
                      key={item.role}
                      onClick={() => {
                        setCurrentRole(item.role);
                        setCurrentView(item.view);
                        setShowRoleMenu(false);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-left transition-colors ${
                        isSelected 
                          ? 'bg-[#C7A879]/20 text-[#DFCAA7] font-semibold' 
                          : 'text-neutral-300 hover:bg-[#212723] hover:text-[#EEE6D9]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#C7A879]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Primary Action Button */}
          <button
            onClick={() => setCurrentView('explore')}
            className="px-4 py-2 text-xs font-semibold text-[#191E1B] bg-[#C7A879] rounded-lg hover:bg-[#DFCAA7] transition-all whitespace-nowrap shrink-0 shadow-sm shadow-[#C7A879]/20 active:scale-95 tracking-wide"
          >
            Reserve Table
          </button>
        </div>

      </div>

      {/* Mobile navigation strip */}
      <div className="flex md:hidden overflow-x-auto border-t border-neutral-800/60 bg-neutral-900/70 px-4 py-2 gap-4 text-xs font-medium scrollbar-none">
        <button
          onClick={() => setCurrentView('home')}
          className={`whitespace-nowrap shrink-0 ${currentView === 'home' ? 'text-amber-400 font-semibold' : 'text-neutral-400'}`}
        >
          Home
        </button>
        <button
          onClick={() => setCurrentView('explore')}
          className={`whitespace-nowrap shrink-0 ${currentView === 'explore' ? 'text-amber-400 font-semibold' : 'text-neutral-400'}`}
        >
          Explore
        </button>
        <button
          onClick={() => {
            setCurrentRole('chef');
            setCurrentView('chef-dashboard');
          }}
          className={`whitespace-nowrap shrink-0 flex items-center gap-1 ${currentView === 'chef-dashboard' ? 'text-amber-400 font-semibold' : 'text-neutral-400'}`}
        >
          <ChefHat className="h-3 w-3" />
          Chef KDS
        </button>
        <button
          onClick={() => {
            setCurrentRole('waiter');
            setCurrentView('waiter-dashboard');
          }}
          className={`whitespace-nowrap shrink-0 flex items-center gap-1 ${currentView === 'waiter-dashboard' ? 'text-amber-400 font-semibold' : 'text-neutral-400'}`}
        >
          <UserCheck className="h-3 w-3" />
          Floor Waiter
        </button>
        <button
          onClick={() => {
            setCurrentRole('manager');
            setCurrentView('partner-dashboard');
          }}
          className={`whitespace-nowrap shrink-0 ${currentView === 'partner-dashboard' ? 'text-amber-400 font-semibold' : 'text-neutral-400'}`}
        >
          Partner
        </button>
        <button
          onClick={() => setCurrentView('concurrency-lab')}
          className={`whitespace-nowrap shrink-0 flex items-center gap-1 ${currentView === 'concurrency-lab' ? 'text-indigo-400 font-semibold' : 'text-neutral-400'}`}
        >
          <Cpu className="h-3 w-3" />
          Concurrency Lab
        </button>
        <button
          onClick={() => setCurrentView('admin-dashboard')}
          className={`whitespace-nowrap shrink-0 ${currentView === 'admin-dashboard' ? 'text-amber-400 font-semibold' : 'text-neutral-400'}`}
        >
          Admin
        </button>
      </div>
    </header>
  );
};
