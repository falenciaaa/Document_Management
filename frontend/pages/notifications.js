import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import apiClient from '../lib/api';

export default function Notifications() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchNotifications();
    }
  }, [user, loading, router]);

  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const { data } = await apiClient.get('/notifications');
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications');
    } finally {
      setLoadingNotifications(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiClient.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Failed to mark all as read');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <Layout>
      <div style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '600' }}>Notifications</h1>
          {notifications.some(n => !n.is_read) && (
            <button onClick={markAllAsRead} className="btn btn-secondary">
              Mark All as Read
            </button>
          )}
        </div>

        <div className="card">
          {loadingNotifications ? (
            <div className="loading">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">No notifications</div>
          ) : (
            <div>
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  style={{
                    padding: '16px',
                    borderBottom: '1px solid #e0e0e0',
                    background: notification.is_read ? '#ffffff' : '#f9f9f9',
                    cursor: 'pointer'
                  }}
                  onClick={() => !notification.is_read && markAsRead(notification.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: notification.is_read ? 'normal' : '600', marginBottom: '4px' }}>
                        {notification.title}
                      </div>
                      <div style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>
                        {notification.message}
                      </div>
                      <div style={{ color: '#999', fontSize: '12px' }}>
                        {new Date(notification.created_at).toLocaleString()}
                      </div>
                    </div>
                    {!notification.is_read && (
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#1a1a1a',
                        marginLeft: '12px',
                        marginTop: '8px'
                      }} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
