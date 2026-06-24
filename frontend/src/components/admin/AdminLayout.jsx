import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FaSeedling, FaThLarge, FaUsers, FaBoxOpen, FaClipboardList,
  FaSignOutAlt, FaBars, FaTimes,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const adminNav = [
  { to: '/admin/dashboard', icon: <FaThLarge />,       label: 'Dashboard' },
  { to: '/admin/users',     icon: <FaUsers />,          label: 'Users' },
  { to: '/admin/crops',     icon: <FaBoxOpen />,        label: 'Crops' },
  { to: '/admin/orders',    icon: <FaClipboardList />,  label: 'Orders' },
];

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white
        transform transition-transform duration-200 flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>

        <div className="flex items-center gap-2 px-6 h-16 border-b border-gray-800">
          <div className="bg-primary-600 text-white p-2 rounded-xl">
            <FaSeedling className="text-lg" />
          </div>
          <span className="font-display font-bold text-lg">
            Agri<span className="text-primary-400">Connect</span>
          </span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-gray-400">
            <FaTimes />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-gray-800">
          <p className="font-semibold truncate">{user?.name}</p>
          <p className="text-xs text-gray-400">Administrator</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {adminNav.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors
                  ${isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-gray-800">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-gray-800 transition-colors w-full">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between h-16 px-4 bg-white border-b border-gray-100">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500 text-xl">
            <FaBars />
          </button>
          <span className="font-display font-bold text-gray-900">AgriConnect Admin</span>
          <div className="w-6" />
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
