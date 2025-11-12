import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({
  menuItems,
  sidebarTitle,
  showSettings = true,
  headerVariant
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        menuItems={menuItems}
        title={sidebarTitle}
        showSettings={showSettings}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header variant={headerVariant} />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
