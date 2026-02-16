import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/Layout';
import apiClient from '../../lib/api';

export default function Documents() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const limit = 10;

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchDocuments();
    }
  }, [user, loading, router, page, search]);

  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const { data } = await apiClient.get('/documents', {
        params: {
          limit,
          offset: (page - 1) * limit,
          search: search || undefined
        }
      });
      setDocuments(data.documents);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to fetch documents');
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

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
          <h1 style={{ fontSize: '28px', fontWeight: '600' }}>Documents</h1>
          <button onClick={() => setShowUploadModal(true)} className="btn btn-primary">
            Upload Document
          </button>
        </div>

        <div className="search-bar">
          <input
            type="text"
            className="form-input"
            placeholder="Search documents..."
            value={search}
            onChange={handleSearch}
          />
        </div>

        <div className="card">
          {loadingDocs ? (
            <div className="loading">Loading...</div>
          ) : documents.length === 0 ? (
            <div className="empty-state">No documents found</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id}>
                    <td>{doc.title}</td>
                    <td>{doc.document_type || 'N/A'}</td>
                    <td>
                      <span className={`badge badge-${doc.status.toLowerCase().replace('_', '-')}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td>{doc.creator_name}</td>
                    <td>{new Date(doc.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => router.push(`/documents/${doc.id}`)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '13px' }}
                        >
                          View
                        </button>
                        {doc.status === 'ACTIVE' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedDocument(doc);
                                setShowReplaceModal(true);
                              }}
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '13px' }}
                            >
                              Replace
                            </button>
                            <button
                              onClick={() => {
                                setSelectedDocument(doc);
                                setShowDeleteModal(true);
                              }}
                              className="btn btn-danger"
                              style={{ padding: '6px 12px', fontSize: '13px' }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="pagination-btn"
              >
                Previous
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`pagination-btn ${page === i + 1 ? 'active' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            fetchDocuments();
          }}
        />
      )}

      {showReplaceModal && selectedDocument && (
        <ReplaceModal
          document={selectedDocument}
          onClose={() => {
            setShowReplaceModal(false);
            setSelectedDocument(null);
          }}
          onSuccess={() => {
            setShowReplaceModal(false);
            setSelectedDocument(null);
            fetchDocuments();
          }}
        />
      )}

      {showDeleteModal && selectedDocument && (
        <DeleteModal
          document={selectedDocument}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedDocument(null);
          }}
          onSuccess={() => {
            setShowDeleteModal(false);
            setSelectedDocument(null);
            fetchDocuments();
          }}
        />
      )}
    </Layout>
  );
}

function UploadModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    documentType: '',
    file: null
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('documentType', formData.documentType);
    data.append('file', formData.file);

    try {
      await apiClient.post('/documents', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Upload Document</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Document Type</label>
            <input
              type="text"
              className="form-input"
              value={formData.documentType}
              onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">File</label>
            <input
              type="file"
              className="file-input"
              onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ReplaceModal({ document, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    reason: '',
    file: null
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const data = new FormData();
    data.append('reason', formData.reason);
    data.append('file', formData.file);

    try {
      await apiClient.post(`/documents/${document.id}/replace`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Replace Document</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Replacing: <strong>{document.title}</strong>
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Reason for replacement</label>
            <textarea
              className="form-textarea"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New File</label>
            <input
              type="file"
              className="file-input"
              onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteModal({ document, onClose, onSuccess }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiClient.post(`/documents/${document.id}/delete`, { reason });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Delete Document</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Deleting: <strong>{document.title}</strong>
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Reason for deletion</label>
            <textarea
              className="form-textarea"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-danger" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}