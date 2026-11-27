import React from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { SahoraLogo } from '../brand/SahoraLogo.tsx';
import { SAHORA_BRAND } from '../../config/brand.ts';
import { ShieldCheck, Sparkles, ChefHat, UserCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentView, resetDemoData } = useDineFlow();

  return (
    <footer className="border-t border-[#C7A879]/20 bg-[#191E1B] py-14 text-neutral-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#C7A879]/15">
          
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-3.5">
            <SahoraLogo size="sm" showTagline />
            <p className="text-xs text-[#EEE6D9]/70 leading-relaxed font-light">
              {SAHORA_BRAND.tagline}. {SAHORA_BRAND.description}
            </p>
            <div className="text-[11px] text-[#C7A879]/80 flex items-center gap-1.5 pt-1 font-mono">
              <span>Primary currency: INR (₹)</span>
              <span aria-hidden="true">·</span>
              <span>IST (UTC+05:30)</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#EEE6D9]">
              Guest Discovery
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => setCurrentView('explore')} className="hover:text-[#C7A879] transition-colors">
                  Curated Restaurants
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('moodbite')} className="hover:text-[#C7A879] transition-colors flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-[#C7A879]" />
                  MoodBite Cravings Engine
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('budget')} className="hover:text-[#C7A879] transition-colors">
                  Budget Dining Calculator
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('reservations')} className="hover:text-[#C7A879] transition-colors">
                  Reservations & Live Queue
                </button>
              </li>
            </ul>
          </div>

          {/* Connected Operations */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#EEE6D9]">
              Connected Operations
            </h4>
            <ul className="space-y-1.5 text-xs text-neutral-400">
              <li>
                <button onClick={() => setCurrentView('chef-dashboard')} className="hover:text-[#C7A879] transition-colors flex items-center gap-1.5">
                  <ChefHat className="h-3 w-3 text-[#C7A879]" />
                  Smart Kitchen KDS
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('waiter-dashboard')} className="hover:text-[#C7A879] transition-colors flex items-center gap-1.5">
                  <UserCheck className="h-3 w-3 text-[#C7A879]" />
                  Floor Waiter Operations
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('concurrency-lab')} className="hover:text-[#C7A879] transition-colors flex items-center gap-1.5">
                  <Cpu className="h-3 w-3 text-indigo-400" />
                  Academic Concurrency Lab
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('partner-dashboard')} className="hover:text-[#C7A879] transition-colors">
                  Restaurateur Partner Portal
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('admin-dashboard')} className="hover:text-[#C7A879] transition-colors">
                  Platform Verification Console
                </button>
              </li>
            </ul>
          </div>

          {/* Regional Launch Market */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#EEE6D9]">
              Regional Launch Market
            </h4>
            <ul className="space-y-1 text-xs text-neutral-400">
              <li>Greater Warangal, Telangana</li>
              <li>Hanamkonda & Naimnagar Strip</li>
              <li>Kazipet Junction & Subedari</li>
              <li>Kakatiya University Heritage Corridor</li>
              <li>Chowrasta & Fort Warangal</li>
            </ul>
            <div className="pt-2">
              <button onClick={resetDemoData} className="text-[11px] text-neutral-500 hover:text-[#C7A879] transition-colors text-left underline">
                Restore Curated Demo Data
              </button>
            </div>
          </div>
        </div>

        {/* Disclaimer & Verification notice */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-2 text-neutral-400">
            <ShieldCheck className="h-4 w-4 text-[#C7A879] shrink-0" />
            <p>
              SAHORA Hospitality Intelligence: All data synchronization and table allocations are protected by semaphore and mutex concurrency locks.
            </p>
          </div>
          <div className="whitespace-nowrap shrink-0 text-[#C7A879]/90 font-mono text-[11px]">
            {SAHORA_BRAND.copyright}
          </div>
        </div>
      </div>
    </footer>
  );
};
