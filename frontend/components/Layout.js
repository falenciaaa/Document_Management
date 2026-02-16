import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import apiClient from '../lib/api';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const { data } = await apiClient.get('/notifications/unread-count');
      setUnreadCount(data.count);
    } catch (error) {
      console.error('Failed to fetch unread count');
    }
  };

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-brand">Document Management System</div>
        <div className="navbar-menu">
          <Link href="/dashboard" className={`navbar-link ${router.pathname === '/dashboard' ? 'active' : ''}`}>
            Dashboard
          </Link>
          <Link href="/documents" className={`navbar-link ${router.pathname === '/documents' ? 'active' : ''}`}>
            Documents
          </Link>
          {user.role === 'ADMIN' && (
            <Link href="/admin/requests" className={`navbar-link ${router.pathname === '/admin/requests' ? 'active' : ''}`}>
              Requests
            </Link>
          )}
          <Link href="/notifications" className={`navbar-link ${router.pathname === '/notifications' ? 'active' : ''}`}>
            Notifications
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </Link>
          <div className="navbar-link" style={{ fontWeight: 500 }}>
            {user.name}
          </div>
          <button onClick={logout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </nav>
      <div className="container">
        {children}
      </div>
    </div>
  );
}
