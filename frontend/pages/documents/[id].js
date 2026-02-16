import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/Layout';
import apiClient from '../../lib/api';

export default function DocumentDetail() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const [document, setDocument] = useState(null);
  const [loadingDoc, setLoadingDoc] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && id) {
      fetchDocument();
    }
  }, [user, loading, router, id]);

  const fetchDocument = async () => {
    setLoadingDoc(true);
    try {
      const { data } = await apiClient.get(`/documents/${id}`);
      setDocument(data);
    } catch (error) {
      console.error('Failed to fetch document');
    } finally {
      setLoadingDoc(false);
    }
  };

  if (loading || loadingDoc) {
    return <div className="loading">Loading...</div>;
  }

  if (!user || !document) {
    return null;
  }

  return (
    <Layout>
      <div style={{ marginTop: '40px' }}>
        <button onClick={() => router.back()} className="btn btn-secondary" style={{ marginBottom: '24px' }}>
          Back
        </button>

        <div className="card">
          <h1 style={{ fontSize: '28px', fontWeight: '600', marginBottom: '24px' }}>
            {document.title}
          </h1>

          <div style={{ display: 'grid', gap: '20px' }}>
            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Description</div>
              <div>{document.description || 'No description'}</div>
            </div>

            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Document Type</div>
              <div>{document.document_type || 'N/A'}</div>
            </div>

            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Status</div>
              <span className={`badge badge-${document.status.toLowerCase().replace('_', '-')}`}>
                {document.status}
              </span>
            </div>

            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Version</div>
              <div>{document.version}</div>
            </div>

            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Created By</div>
              <div>{document.creator_name} ({document.creator_email})</div>
            </div>

            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>Created At</div>
              <div>{new Date(document.created_at).toLocaleString()}</div>
            </div>

            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>File</div>
              <a
                href={`http://localhost:3001${document.file_url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ display: 'inline-block' }}
              >
                Download File
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
