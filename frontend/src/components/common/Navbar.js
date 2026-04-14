import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  FiShoppingCart, FiMenu, FiX, FiHeart,
  FiUser, FiPackage, FiSettings, FiLogOut, FiBell, FiMessageSquare
} from 'react-icons/fi';
import { settingsAPI, messageAPI } from '../../services/api';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout, unreadMessages } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileDropdownRef = useRef(null);
  const notifDropdownRef = useRef(null);
  
  const [messages, setMessages] = useState([]);
  
  const [branding, setBranding] = useState({
    nameMain: 'Khushi',
    nameSub: 'ENTERPRISE',
    logoEmoji: '🧼',
    logoImage: ''
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('scroll', onScroll);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMessages();
    }
  }, [isAuthenticated]);

  const fetchMessages = async () => {
    try {
      const res = await messageAPI.getMy();
      let msgs = res.data.messages || [];
      // Optimistically hide the red dot race condition when landing on inbox
      if (location.pathname === '/inbox') {
        msgs = msgs.map(m => ({ ...m, isRead: true }));
      }
      setMessages(msgs);
    } catch (e) {}
  };

  const handleMarkAsRead = async (e, id) => {
    e?.stopPropagation();
    try {
      await messageAPI.markAsRead(id);
      setMessages(prev => prev.map(m => m._id === id ? { ...m, isRead: true } : m));
    } catch (e) {}
  };

  const handleBellClick = () => {
    const isOpening = !notificationsOpen;
    setNotificationsOpen(isOpening);
    
    if (isOpening) {
      const unreadMsgs = messages.filter(m => !m.isRead);
      if (unreadMsgs.length > 0) {
        setMessages(prev => prev.map(m => ({ ...m, isRead: true })));
        unreadMsgs.forEach(m => {
          messageAPI.markAsRead(m._id).catch(() => {});
        });
      }
    }
  };

  useEffect(() => {
    settingsAPI.get().then(res => {
      if (res.data.settings?.branding) {
        setBranding(res.data.settings.branding);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => { setMenuOpen(false); setProfileOpen(false); }, [location]);

  const handleLogout = () => { logout(); navigate('/'); };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/custom-builder', label: '✨ Build Soap' },
    { to: '/skin-quiz', label: 'Skin Match' },
    { to: '/support', label: 'Help & Contact' },
    { to: '/about', label: 'About Us' },
  ];

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white/80 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
              {branding.logoImage ? (
                <img src={branding.logoImage} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-lg">{branding.logoEmoji}</span>
              )}
            </div>
            <div>
              <span className="font-display font-bold text-gray-900 text-lg leading-none block">{branding.nameMain}</span>
              <span className="text-xs text-rose-400 tracking-widest uppercase">{branding.nameSub}</span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.to ? 'text-rose-500' : 'text-gray-600 hover:text-rose-500'
                }`}>
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin" className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors">
                Admin
              </Link>
            )}
          </div>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated && (
              <Link to="/wishlist" className="p-2 text-gray-500 hover:text-rose-500 transition-colors">
                <FiHeart size={18} />
              </Link>
            )}

            <Link to="/cart" className="relative p-2 text-gray-500 hover:text-rose-500 transition-colors">
              <FiShoppingCart size={18} />
              {cartCount > 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cartCount > 9 ? '9+' : cartCount}
                </motion.span>
              )}
            </Link>

            {isAuthenticated && (
              <div className="relative" ref={notifDropdownRef}>
                <button onClick={handleBellClick}
                  className="relative p-2 text-gray-500 hover:text-rose-500 transition-colors">
                  <FiBell size={18} />
                  {messages.filter(m => !m.isRead).length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse shadow-[0_0_0_2px_white]"></span>
                  )}
                </button>

                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 flex flex-col max-h-[400px]"
                    >
                      <div className="px-4 border-b border-gray-100 pb-2 mb-2 flex justify-between items-center">
                        <span className="font-bold text-gray-800 text-sm">Notifications</span>
                        <span className="bg-rose-50 text-rose-600 text-[10px] px-2 py-0.5 rounded-full font-bold">{messages.filter(m => !m.isRead).length} new</span>
                      </div>
                      <div className="flex-1 overflow-y-auto overflow-x-hidden">
                        {messages.length === 0 ? (
                          <div className="p-4 text-center text-sm text-gray-400">No messages</div>
                        ) : (
                          messages.map((msg) => (
                            <Link to="/inbox" key={msg._id} onClick={() => { setNotificationsOpen(false); if (!msg.isRead) handleMarkAsRead({stopPropagation:()=> {}}, msg._id); }} className={`p-3 mx-2 rounded-xl mb-1 cursor-pointer transition-colors flex gap-3 group relative ${msg.isRead ? 'hover:bg-gray-50 opacity-70' : 'bg-rose-50/50 hover:bg-rose-50 border border-rose-100/50'}`}>
                              <div className={`w-8 h-8 rounded-full flex shrink-0 items-center justify-center ${msg.type === 'admin_direct' || msg.type === 'support' ? 'bg-indigo-100 text-indigo-500' : 'bg-rose-100 text-rose-500'}`}>
                                {msg.type === 'admin_direct' || msg.type === 'support' ? <FiMessageSquare size={14}/> : <FiPackage size={14}/>}
                              </div>
                              <div className="flex-1 min-w-0 pr-6">
                                <p className={`text-sm truncate ${msg.isRead ? 'text-gray-700' : 'font-bold text-gray-900'}`}>{msg.subject}</p>
                                <p className="text-xs text-gray-500 truncate mt-0.5">{msg.body}</p>
                              </div>
                              {!msg.isRead && (
                                <button onClick={(e) => handleMarkAsRead(e, msg._id)} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white shadow-sm border border-gray-100 text-gray-400 hover:text-gray-900 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex">
                                  <FiX size={12} />
                                </button>
                              )}
                            </Link>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {isAuthenticated ? (
              <div className="relative" ref={profileDropdownRef}>
                <button onClick={() => setProfileOpen(!profileOpen)}
                  className="relative flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-100 px-3 py-1.5 rounded-full transition-colors ml-2">
                  <div className="w-6 h-6 bg-rose-100 rounded-full flex items-center justify-center text-xs font-bold text-rose-700">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-700 max-w-[80px] truncate">{user?.name}</span>
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-rose-100 py-2 z-50"
                    >
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-purple-600 hover:bg-purple-50">
                          <FiSettings size={14} /> Admin Panel
                        </Link>
                      )}
                      <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-rose-50">
                        <FiUser size={14} /> My Profile
                      </Link>
                      <Link to="/inbox" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-rose-50 flex justify-between">
                        <span className="flex items-center gap-2"><FiBell size={14} /> Notifications</span>
                        {messages.filter(m => !m.isRead).length > 0 && (
                          <span className="bg-rose-100 text-rose-600 text-[10px] px-1.5 py-0.5 rounded-md font-bold">{messages.filter(m => !m.isRead).length}</span>
                        )}
                      </Link>
                      <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-rose-50">
                        <FiPackage size={14} /> My Orders
                      </Link>
                      <Link to="/wishlist" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-rose-50">
                        <FiHeart size={14} /> Wishlist
                      </Link>
                      <hr className="my-1 border-rose-100" />
                      <button onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 w-full text-left">
                        <FiLogOut size={14} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-outline text-sm py-2 px-4">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile right */}
          <div className="md:hidden flex items-center gap-2">
            <Link to="/cart" className="relative p-2 text-gray-500">
              <FiShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 text-gray-500">
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white border-t border-rose-100 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to}
                  className="block py-3 px-4 rounded-xl text-gray-700 hover:bg-rose-50 hover:text-rose-500 font-medium">
                  {link.label}
                </Link>
              ))}
              <hr className="border-rose-100 my-2" />
              {isAuthenticated ? (
                <>
                  {isAdmin && <Link to="/admin" className="block py-3 px-4 rounded-xl text-purple-600 hover:bg-purple-50">Admin Panel</Link>}
                  <Link to="/profile" className="block py-3 px-4 rounded-xl text-gray-700 hover:bg-rose-50">My Profile</Link>
                  <Link to="/orders" className="block py-3 px-4 rounded-xl text-gray-700 hover:bg-rose-50">My Orders</Link>
                  <button onClick={handleLogout} className="w-full text-left py-3 px-4 rounded-xl text-red-500 hover:bg-red-50">
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" className="flex-1 btn-outline text-center text-sm py-2">Login</Link>
                  <Link to="/register" className="flex-1 btn-primary text-center text-sm py-2">Sign Up</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
