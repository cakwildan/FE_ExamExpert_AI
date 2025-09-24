import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Brain } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignInAlt, faUserPlus, faUser, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';

interface NavbarProps {
  onMenuClick?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="h-16 bg-primary backdrop-blur-md text-white border-b border-primary-dark shadow-lg sticky top-0 z-50">
      <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/50 to-primary/90"></div>
      <div className="container mx-auto h-full px-4 max-w-7xl relative z-10">
        <div className="flex items-center justify-between h-full">
          {/* Left section */}
          <div className="flex items-center space-x-4">
            {isAuthenticated && (
              <button
                onClick={onMenuClick}
                className="p-2 bg-secondary text-white md:hidden neo-btn"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-xl px-4 py-2 bg-transparent text-white"
              style={{ fontFamily: 'system-ui, Avenir, Helvetica, Arial, sans-serif' }}
            >
              <Brain className="w-6 h-6 text-white" />
              <span className="hidden sm:inline font-medium">ExamExpert AI</span>
            </Link>
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 px-4 py-2 bg-secondary text-white neo-btn"
                >
                  <FontAwesomeIcon icon={faUser} className="w-5 h-5" />
                  <span className="hidden sm:inline">{user?.username}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-error text-white neo-btn"
                >
                  <FontAwesomeIcon icon={faSignOutAlt} className="w-5 h-5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="flex items-center space-x-2 px-4 py-2 bg-secondary text-white neo-btn"
                >
                  <FontAwesomeIcon icon={faSignInAlt} className="w-5 h-5" />
                  <span>Masuk</span>
                </Link>
                <Link
                  to="/register"
                  className="flex items-center space-x-2 px-4 py-2 bg-accent text-white neo-btn"
                >
                  <FontAwesomeIcon icon={faUserPlus} className="w-5 h-5" />
                  <span>Daftar</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
