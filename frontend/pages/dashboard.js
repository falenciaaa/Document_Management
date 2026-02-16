import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import apiClient from '../lib/api';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalDocuments: 0,
    activeDocuments: 0,
    pendingRequests: 0,
    unreadNotifications: 0
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchStats();
    }
  }, [user, loading, router]);

  const fetchStats = async () => {
    try {
      const [docsResponse, requestsResponse, notificationsResponse] = await Promise.all([
        apiClient.get('/documents?limit=1'),
        apiClient.get('/permission-requests?status=PENDING'),
        apiClient.get('/notifications/unread-count')
      ]);

      setStats({
        totalDocuments: docsResponse.data.total || 0,
        activeDocuments: docsResponse.data.total || 0,
        pendingRequests: requestsResponse.data.length || 0,
        unreadNotifications: notificationsResponse.data.count || 0
      });
    } catch (error) {
      console.error('Failed to fetch stats');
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
        <h1 style={{ marginBottom: '32px', fontSize: '28px', fontWeight: '600' }}>
          Welcome, {user.name}
        </h1>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div className="card">
            <div style={{ fontSize: '32px', fontWeight: '600', marginBottom: '8px' }}>
              {stats.totalDocuments}
            </div>
            <div style={{ color: '#666', fontSize: '14px' }}>Total Documents</div>
          </div>

          <div className="card">
            <div style={{ fontSize: '32px', fontWeight: '600', marginBottom: '8px' }}>
              {stats.activeDocuments}
            </div>
            <div style={{ color: '#666', fontSize: '14px' }}>Active Documents</div>
          </div>

          <div className="card">
            <div style={{ fontSize: '32px', fontWeight: '600', marginBottom: '8px' }}>
              {stats.pendingRequests}
            </div>
            <div style={{ color: '#666', fontSize: '14px' }}>Pending Requests</div>
          </div>

          <div className="card">
            <div style={{ fontSize: '32px', fontWeight: '600', marginBottom: '8px' }}>
              {stats.unreadNotifications}
            </div>
            <div style={{ color: '#666', fontSize: '14px' }}>Unread Notifications</div>
          </div>
        </div>

        <div style={{ marginTop: '40px', display: 'flex', gap: '12px' }}>
          <button onClick={() => router.push('/documents')} className="btn btn-primary">
            View Documents
          </button>
          {user.role === 'ADMIN' && (
            <button onClick={() => router.push('/admin/requests')} className="btn btn-secondary">
              Review Requests
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
