import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Determine Title based on current route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Quality Inspection Dashboard';
    if (path.startsWith('/production')) return 'Textile Production Management';
    if (path.startsWith('/quality-inspection')) return 'Fabric Quality Inspection QA';
    if (path.startsWith('/yarn-inspection')) return 'Yarn Quality Inspection';
    return 'Secure Textile Inspection';
  };

  return (
    <div className="app-container textile-weave-bg">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <div className="main-content">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          title={getPageTitle()}
        />
        
        <main className="page-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;

