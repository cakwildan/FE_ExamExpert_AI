import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuthStore } from '../stores/authStore';

const Layout: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="min-h-screen bg-brutalist-gray relative flex flex-col">
      {/* Navigation - Brutalist Header Bar */}
      <Navbar onMenuClick={toggleSidebar} />
      
      <div className="flex relative flex-1">
        {/* Sidebar - only show when authenticated */}
        {isAuthenticated && (
          <>
            {/* Desktop Sidebar - Always visible */}
            <div className="hidden md:block">
              <Sidebar />
            </div>
            
            {/* Mobile Sidebar - Only visible when toggled */}
            {isSidebarOpen && (
              <div className="md:hidden">
                <Sidebar />
              </div>
            )}
          </>
        )}
        
        {/* Overlay for mobile sidebar */}
        {isAuthenticated && isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={toggleSidebar}
          />
        )}
        
        {/* Main Content */}
        <main 
          className={`
            flex-1 min-h-[calc(100vh-64px)]
            transition-all duration-300 ease-in-out
            ${isAuthenticated ? 'md:ml-[328px]' : ''}
            text-brutalist-black relative
          `}
        >
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
