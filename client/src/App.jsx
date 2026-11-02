import React, { useState, useEffect } from 'react';
import api from './services/api';
import { CheckCircle2, AlertCircle, RefreshCw, Server, Database, Sparkles } from 'lucide-react';

function App() {
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHealthCheck = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/health');
      setHealthData(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealthCheck();
  }, []);

  return (
    <div className="container" style={{ maxWidth: '800px', paddingTop: '4rem' }}>
      <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <Sparkles color="#4f46e5" size={28} />
          <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '-0.02em' }}>
            LINGOTRAN
          </span>
        </div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--neutral-dark)', marginBottom: '0.5rem' }}>
          Learner Progress Dashboard
        </h1>
        <p style={{ color: 'var(--neutral-muted)', fontSize: '1.1rem' }}>
          Phase 2 System Health & Connectivity Verification
        </p>
      </header>

      <main className="card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--neutral-border)', paddingBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--neutral-dark)' }}>
              Environment & Connection Diagnostics
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--neutral-muted)' }}>
              Testing React SPA ⟷ Express REST API ⟷ MongoDB Connection
            </p>
          </div>
          <button
            onClick={fetchHealthCheck}
            disabled={loading}
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Recheck
          </button>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '2.5rem 0' }}>
            <p style={{ color: 'var(--neutral-muted)', fontSize: '0.95rem' }}>
              Pinging Express backend health endpoint...
            </p>
          </div>
        )}

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-sm)', padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <AlertCircle color="#dc2626" size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: '#991b1b', fontSize: '0.9rem' }}>Backend Connection Notice:</strong>
              <p style={{ color: '#b91c1c', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                {error}. Make sure the Express server is running on port 5000.
              </p>
            </div>
          </div>
        )}

        {healthData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="card" style={{ background: '#f8fafc', padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Server size={18} color="#4f46e5" />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Express API Server</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-success">Online (Port 5000)</span>
                </div>
              </div>

              <div className="card" style={{ background: '#f8fafc', padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Database size={18} color="#10b981" />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>MongoDB Database</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={`badge ${healthData.database === 'connected' ? 'badge-success' : 'badge-warning'}`}>
                    {healthData.database === 'connected' ? 'Connected (Port 27017)' : 'Disconnected'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ background: '#f1f5f9', borderRadius: 'var(--radius-sm)', padding: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <CheckCircle2 color="#10b981" size={18} />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>
                  Health Check Response Envelope:
                </span>
              </div>
              <pre style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: '#334155', overflowX: 'auto', background: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--neutral-border)' }}>
                {JSON.stringify(healthData, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </main>

      <footer style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--neutral-muted)', fontSize: '0.85rem' }}>
        Lingotran Learner Progress Dashboard • Intern: Anju A. Gowda • Mentor: Harshan Aiyappa
      </footer>
    </div>
  );
}

export default App;
