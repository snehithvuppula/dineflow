/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SahoraProvider, useSahora } from './context/DineFlowContext.tsx';
import { Header } from './components/common/Header.tsx';
import { Footer } from './components/common/Footer.tsx';
import { ToastContainer } from './components/common/Toast.tsx';
import { HomePageView } from './components/home/HomePageView.tsx';
import { ExploreMarketplaceView } from './components/discovery/ExploreMarketplaceView.tsx';
import { MoodBiteSection } from './components/moodbite/MoodBiteSection.tsx';
import { BudgetCalculatorView } from './components/discovery/BudgetCalculatorModal.tsx';
import { RestaurantProfileView } from './components/restaurant/RestaurantProfileView.tsx';
import { CustomerProfileView } from './components/profile/CustomerProfileView.tsx';
import { PartnerDashboardView } from './components/partner/PartnerDashboardView.tsx';
import { AdminDashboardView } from './components/admin/AdminDashboardView.tsx';
import { ChefDashboardView } from './components/chef/ChefDashboardView.tsx';
import { WaiterDashboardView } from './components/waiter/WaiterDashboardView.tsx';
import { ConcurrencyLabView } from './components/concurrency/ConcurrencyLabView.tsx';

const AppContent: React.FC = () => {
  const { currentView } = useSahora();

  return (
    <div className="min-h-screen flex flex-col bg-[#191E1B] text-[#EEE6D9] selection:bg-[#C7A879]/20 selection:text-[#DFCAA7]">
      <Header />
      
      <main className="flex-1">
        {currentView === 'home' && <HomePageView />}
        {currentView === 'explore' && <ExploreMarketplaceView />}
        {currentView === 'moodbite' && <MoodBiteSection isStandalonePage />}
        {currentView === 'budget' && <BudgetCalculatorView isStandalonePage />}
        {currentView === 'restaurant-detail' && <RestaurantProfileView />}
        {currentView === 'reservations' && <CustomerProfileView />}
        {currentView === 'customer-profile' && <CustomerProfileView />}
        {currentView === 'partner-dashboard' && <PartnerDashboardView />}
        {currentView === 'chef-dashboard' && <ChefDashboardView />}
        {currentView === 'waiter-dashboard' && <WaiterDashboardView />}
        {currentView === 'concurrency-lab' && <ConcurrencyLabView />}
        {currentView === 'admin-dashboard' && <AdminDashboardView />}
      </main>

      <Footer />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <SahoraProvider>
      <AppContent />
    </SahoraProvider>
  );
}
