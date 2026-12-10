import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import QuickEmergencyFab from '../components/QuickEmergencyFab';
import CommandPalette from '../components/CommandPalette';

export default function MainLayout() {
  const location = useLocation();
  return (
    <>
      <Header />
      <main id="main-content" className="main-content">
        <div key={location.pathname} className="container page-enter">
          <Outlet />
        </div>
      </main>
      <QuickEmergencyFab />
      <CommandPalette />
      <Footer />
    </>
  );
}
