import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/Layout';
import apiClient from '../../lib/api';

export default function AdminRequests() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('PENDING');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'ADMIN') {
      router.push('/dashboard');
    } else if (user) {
      fetchRequests();
    }
  }, [user, loading, router, filter]);

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const { data } = await apiClient.get('/permission-requests', {
        params: { status: filter }
      });
      setRequests(data);
    } catch (error) {
      console.error('Failed to fetch requests');
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleViewRequest = async (requestId) => {
    try {
      const { data } = await apiClient.get(`/permission-requests/${requestId}`);
      setSelectedRequest(data);
      setShowModal(true);
    } catch (error) {
      console.error('Failed to fetch request details');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <Layout>
      <div style={{ marginTop: '40px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '600', marginBottom: '24px' }}>
          Permission Requests
        </h1>

        <div style={{ marginBottom: '20px' }}>
          <select
            className="form-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ maxWidth: '200px' }}
          >
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="card">
          {loadingRequests ? (
            <div className="loading">Loading...</div>
          ) : requests.length === 0 ? (
            <div className="empty-state">No requests found</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Type</th>
                  <th>Requested By</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.document_title}</td>
                    <td>{request.request_type}</td>
                    <td>{request.requester_name}</td>
                    <td>
                      <span className={`badge badge-${request.status.toLowerCase()}`}>
                        {request.status}
                      </span>
                    </td>
                    <td>{new Date(request.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        onClick={() => handleViewRequest(request.id)}
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && selectedRequest && (
        <RequestModal
          request={selectedRequest}
          onClose={() => {
            setShowModal(false);
            setSelectedRequest(null);
          }}
          onSuccess={() => {
            setShowModal(false);
            setSelectedRequest(null);
            fetchRequests();
          }}
        />
      )}
    </Layout>
  );
}

function RequestModal({ request, onClose, onSuccess }) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setError('');
    setLoading(true);
    try {
      await apiClient.post(`/permission-requests/${request.id}/approve`, { comment });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setError('');
    setLoading(true);
    try {
      await apiClient.post(`/permission-requests/${request.id}/reject`, { comment });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Request Details</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Document</div>
            <div>{request.document_title}</div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Request Type</div>
            <div>{request.request_type}</div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Requested By</div>
            <div>{request.requester_name}</div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Reason</div>
            <div>{request.reason}</div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Status</div>
            <span className={`badge badge-${request.status.toLowerCase()}`}>
              {request.status}
            </span>
          </div>

          {request.request_type === 'REPLACE' && request.new_file_url && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>New File</div>
              <a
                href={`http://localhost:3001${request.new_file_url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ display: 'inline-block' }}
              >
                Download New File
              </a>
            </div>
          )}

          {request.current_file_url && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Current File</div>
              <a
                href={`http://localhost:3001${request.current_file_url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ display: 'inline-block' }}
              >
                Download Current File
              </a>
            </div>
          )}
        </div>

        {request.status === 'PENDING' && (
          <>
            <div className="form-group">
              <label className="form-label">Admin Comment</label>
              <textarea
                className="form-textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional comment"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button onClick={handleApprove} className="btn btn-success" disabled={loading}>
                {loading ? 'Processing...' : 'Approve'}
              </button>
              <button onClick={handleReject} className="btn btn-danger" disabled={loading}>
                {loading ? 'Processing...' : 'Reject'}
              </button>
              <button onClick={onClose} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </>
        )}

        {request.status !== 'PENDING' && (
          <>
            {request.admin_comment && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Admin Comment</div>
                <div>{request.admin_comment}</div>
              </div>
            )}
            <button onClick={onClose} className="btn btn-secondary">
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
}
