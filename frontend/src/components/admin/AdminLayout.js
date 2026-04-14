import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome, FiPackage, FiShoppingBag, FiUsers, FiSettings,
  FiMenu, FiX, FiLogOut, FiDroplet, FiBarChart2, FiChevronRight, FiStar, FiSliders, FiMessageSquare
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { settingsAPI, supportAPI } from '../../services/api';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: FiBarChart2, exact: true },
  { to: '/admin/products', label: 'Products', icon: FiPackage },
  { to: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/reviews', label: 'Reviews', icon: FiStar },
  // { to: '/admin/ingredients', label: 'Ingredients', icon: FiDroplet },
  { to: '/admin/support',     label: 'Support Inbox', icon: FiMessageSquare },
  { to: '/admin/settings',    label: 'Site Settings', icon: FiSliders },
  { to: '/admin/builder',     label: 'Builder Options', icon: FiSettings },
];

const AdminLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [openTicketsCount, setOpenTicketsCount] = useState(0);
  const [branding, setBranding] = useState({
    nameMain: 'Khushi',
    nameSub: 'ENTERPRISE',
    logoEmoji: '🧼',
    logoImage: ''
  });

  React.useEffect(() => {
    settingsAPI.get().then(res => {
      if (res.data.settings?.branding) {
        setBranding(res.data.settings.branding);
      }
    }).catch(() => {});

    supportAPI.getAll({ status: 'open', limit: 1 }).then(res => {
      setOpenTicketsCount(res.data.pagination.total || 0);
    }).catch(() => {});
  }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const Sidebar = ({ mobile = false }) => (
    <div className={`flex flex-col h-full bg-[#1a0a14] text-white ${mobile ? 'w-72' : 'w-64'}`}>
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link to="/admin" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-rose-400 to-pink-600 rounded-xl flex items-center justify-center overflow-hidden">
            {branding.logoImage ? (
              <img src={branding.logoImage} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg">{branding.logoEmoji}</span>
            )}
          </div>
          <div>
            <div className="font-display font-bold text-white text-base leading-none">{branding.nameMain}</div>
            <div className="text-xs text-rose-400 tracking-wider">ADMIN PANEL</div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? location.pathname === to : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              onClick={() => mobile && setSidebarOpen(false)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${
                active
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <Icon size={17} />
                  <span className="font-medium text-sm">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {to === '/admin/support' && openTicketsCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {openTicketsCount}
                    </span>
                  )}
                  {active && <FiChevronRight size={14} />}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <Link to="/" className="flex items-center gap-3 px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors">
          <FiHome size={15} /> View Store
        </Link>
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5">
          <div className="w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center font-bold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">{user?.name}</div>
            <div className="text-xs text-gray-500 truncate">{user?.email}</div>
          </div>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition-colors">
            <FiLogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden" />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              className="fixed left-0 top-0 h-full z-50 md:hidden">
              <Sidebar mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-gray-500 hover:text-gray-700">
              <FiMenu size={20} />
            </button>
            <h1 className="font-display font-bold text-gray-900 text-lg">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400 hidden sm:block">Welcome, {user?.name}</span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
