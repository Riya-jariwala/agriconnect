import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FaSeedling, FaStore, FaThLarge, FaBoxOpen, FaClipboardList,
  FaTruck, FaComments, FaUser, FaSignOutAlt, FaBars, FaTimes,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import chatService from '../../services/chatService';
import socket from '../../socket/socket';

const farmerNav = [
  { to: '/farmer/dashboard',  icon: <FaThLarge />,      label: 'Dashboard' },
  { to: '/farmer/crops',      icon: <FaBoxOpen />,      label: 'My Crops' },
  { to: '/farmer/orders',     icon: <FaClipboardList />, label: 'Orders' },
  { to: '/farmer/transport',  icon: <FaTruck />,        label: 'Transport' },
  { to: '/farmer/chat',       icon: <FaComments />,     label: 'Messages' },
  { to: '/farmer/profile',    icon: <FaUser />,         label: 'Profile' },
];

const retailerNav = [
  { to: '/retailer/dashboard', icon: <FaThLarge />,       label: 'Dashboard' },
  { to: '/retailer/market',    icon: <FaStore />,         label: 'Marketplace' },
  { to: '/retailer/orders',    icon: <FaClipboardList />, label: 'My Orders' },
  { to: '/retailer/transport', icon: <FaTruck />,         label: 'Transport' },
  { to: '/retailer/chat',      icon: <FaComments />,      label: 'Messages' },
  { to: '/retailer/profile',   icon: <FaUser />,          label: 'Profile' },
];

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = user?.role === 'farmer' ? farmerNav : retailerNav;
  const accentColor = user?.role === 'farmer' ? 'primary' : 'earth';

  const fetchUnread = () => {
    chatService.getUnreadCount()
      .then((data) => setUnreadCount(data.count))
      .catch(() => {});
  };

  useEffect(() => {
    fetchUnread();
    socket.on('new_message_notification', fetchUnread);
    return () => socket.off('new_message_notification', fetchUnread);
  }, []);

  // Clear badge whenever entering the chat page
  useEffect(() => {
    if (location.pathname.includes('/chat')) {
      setUnreadCount(0);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* ── Mobile overlay ─────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100
          transform transition-transform duration-200 flex flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 h-16 border-b border-gray-100">
          <div className={`bg-${accentColor}-600 text-white p-2 rounded-xl`}>
            <FaSeedling className="text-lg" />
          </div>
          <span className="font-display font-bold text-lg text-gray-900">
            Agri<span className={`text-${accentColor}-600`}>Connect</span>
          </span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-gray-400">
            <FaTimes />
          </button>
        </div>

        {/* User Info */}
        <div className="px-6 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-900 truncate">{user?.name}</p>
          <p className="text-xs text-gray-400 capitalize">{user?.role} {user?.shopName ? `· ${user.shopName}` : ''}</p>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            const isChat   = item.to.includes('/chat');
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors relative
                  ${isActive
                    ? `bg-${accentColor}-50 text-${accentColor}-700`
                    : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
                {isChat && unreadCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors w-full"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center justify-between h-16 px-4 bg-white border-b border-gray-100">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500 text-xl">
            <FaBars />
          </button>
          <span className="font-display font-bold text-gray-900">AgriConnect</span>
          <div className="w-6" />
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
