import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNotifications, markAllRead } from '../../services/api';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data.data.slice(0, 8));
      setUnread(res.data.unread_count);
    } catch {}
  };

  const handleMarkAllRead = async () => {
    await markAllRead();
    setUnread(0);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const isActive = (path) => location.pathname.startsWith(path);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'counsellor') return '/counsellor';
    return '/student';
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span>GuidanceHub</span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          {!user ? (
            <>
              <Link to="/counsellors" className={isActive('/counsellors') ? 'active' : ''}>Our Counsellors</Link>
              <Link to="/about" className={isActive('/about') ? 'active' : ''}>About</Link>
              <div className="navbar-auth">
                <Link to="/login" className="btn btn-outline-gray btn-sm" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>Register Free</Link>
              </div>
            </>
          ) : (
            <>
              <Link to={getDashboardPath()} className={isActive(getDashboardPath()) ? 'active' : ''}>Dashboard</Link>
              {user.role === 'student' && (
                <>
                  <Link to="/student/counsellors" className={isActive('/student/counsellors') ? 'active' : ''}>Find Counsellor</Link>
                  <Link to="/student/sessions" className={isActive('/student/sessions') ? 'active' : ''}>My Sessions</Link>
                </>
              )}
              {user.role === 'counsellor' && (
                <Link to="/counsellor/sessions" className={isActive('/counsellor/sessions') ? 'active' : ''}>Sessions</Link>
              )}
              {user.role === 'admin' && (
                <>
                  <Link to="/admin/students" className={isActive('/admin/students') ? 'active' : ''}>Students</Link>
                  <Link to="/admin/counsellors" className={isActive('/admin/counsellors') ? 'active' : ''}>Counsellors</Link>
                </>
              )}

              {/* Notifications */}
              <div className="notif-wrap" ref={notifRef}>
                <button className="notif-btn" onClick={() => setShowNotif(!showNotif)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                  {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
                </button>
                {showNotif && (
                  <div className="notif-dropdown">
                    <div className="notif-header">
                      <span>Notifications</span>
                      {unread > 0 && <button onClick={handleMarkAllRead} className="mark-read-btn">Mark all read</button>}
                    </div>
                    <div className="notif-list">
                      {notifications.length === 0 ? (
                        <div className="notif-empty">No notifications yet</div>
                      ) : notifications.map(n => (
                        <div key={n.id} className={`notif-item ${!n.is_read ? 'unread' : ''}`}>
                          <div className="notif-dot" />
                          <div className="notif-content">
                            <p className="notif-title">{n.title}</p>
                            <p className="notif-msg">{n.message}</p>
                            <span className="notif-time">{timeAgo(n.created_at)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User menu */}
              <div className="user-menu-wrap" ref={userRef}>
                <button className="user-menu-btn" onClick={() => setShowUserMenu(!showUserMenu)}>
                  <div className="user-avatar-sm">{user.name?.[0]?.toUpperCase()}</div>
                  <span className="user-name-nav">{user.name?.split(' ')[0]}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-info">
                      <strong>{user.name}</strong>
                      <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
                    </div>
                    <hr />
                    <Link to={`/${user.role}/profile`} onClick={() => setShowUserMenu(false)}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      My Profile
                    </Link>
                    <button onClick={handleLogout}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <button className="hamburger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
