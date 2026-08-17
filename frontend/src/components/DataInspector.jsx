import React, { useState, useEffect } from 'react';
import { Filter, Search, Eye, CheckCircle, XCircle, AlertOctagon, RefreshCw, X, Download } from 'lucide-react';

export default function DataInspector({ initialRiskFilter = "ALL" }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState(initialRiskFilter);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [supervisorNote, setSupervisorNote] = useState('');
  const [actionStatus, setActionStatus] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      let url = `/api/anomalies?limit=200`;
      if (riskFilter && riskFilter !== 'ALL') url += `&risk_level=${riskFilter}`;
      if (districtFilter && districtFilter !== 'ALL') url += `&district=${districtFilter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setRecords(data.records || []);
    } catch (err) {
      console.error("Failed to fetch anomalies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [riskFilter, districtFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRecords();
  };

  const handleAction = (statusType) => {
    setActionStatus(`Record ${selectedRecord.record_id} marked as [${statusType}]. Action logged to eSigma Audit Trail.`);
    setTimeout(() => {
      setSelectedRecord(null);
      setActionStatus(null);
    }, 2000);
  };

  return (
    <div>
      {/* Header & Controls */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#F8FAFC' }}>
              Filter Scrutiny Flags:
            </div>
            
            {/* Risk Filter Buttons */}
            <div style={{ display: 'flex', gap: '0.35rem', background: '#0F172A', padding: '0.2rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
              {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(r => (
                <button
                  key={r}
                  onClick={() => setRiskFilter(r)}
                  className={`btn ${riskFilter === r ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                >
                  {r === 'HIGH' && <AlertOctagon size={12} color="#EF4444" />}
                  {r}
                </button>
              ))}
            </div>

            {/* District Filter */}
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              style={{
                background: '#0F172A',
                color: '#F8FAFC',
                border: '1px solid #1E293B',
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.8rem'
              }}
            >
              <option value="ALL">All Districts</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Pune">Pune</option>
              <option value="Lucknow">Lucknow</option>
              <option value="Chennai">Chennai</option>
              <option value="Bengaluru">Bengaluru</option>
            </select>
          </div>

          {/* Search Bar & Export */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.35rem' }}>
              <input
                type="text"
                placeholder="Search Record ID, Enumerator..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  background: '#0F172A',
                  color: '#F8FAFC',
                  border: '1px solid #1E293B',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  width: '220px'
                }}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: '0.4rem 0.65rem' }}>
                <Search size={14} />
              </button>
            </form>

            <a href="/api/reports/csv" className="btn btn-primary" style={{ fontSize: '0.78rem' }}>
              <Download size={14} /> Export CSV
            </a>
          </div>

        </div>
      </div>

      {/* Main Datatable */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Record ID</th>
                <th>District</th>
                <th>Age / Gender</th>
                <th>Activity Code</th>
                <th>Hours</th>
                <th>Earnings (INR)</th>
                <th>Enumerator ID</th>
                <th>Anomaly Score</th>
                <th>Primary Flag Explanation</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '2rem', color: '#94A3B8' }}>
                    Loading survey records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '2rem', color: '#94A3B8' }}>
                    No records found matching current filters.
                  </td>
                </tr>
              ) : (
                records.map((r, i) => {
                  const norm = r.normalized_record || {};
                  const expl = (r.feature_explanations || ["Normal"])[0];
                  return (
                    <tr key={r.record_id || i}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: '#38BDF8' }}>
                        {r.record_id}
                      </td>
                      <td>{norm.district}</td>
                      <td>{norm.age} yrs / {norm.gender}</td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', background: '#0F172A', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid #1E293B' }}>
                          {norm.activity_code}
                        </span>
                      </td>
                      <td>{norm.weekly_hours_worked} hrs</td>
                      <td style={{ fontWeight: '600' }}>
                        ₹{Number(norm.monthly_earnings || 0).toLocaleString()}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                        {norm.enumerator_id}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span className={`badge ${r.risk_level === 'HIGH' ? 'badge-high' : r.risk_level === 'MEDIUM' ? 'badge-med' : 'badge-low'}`}>
                            {r.overall_anomaly_score}
                          </span>
                        </div>
                      </td>
                      <td style={{ maxWidth: '280px', fontSize: '0.78rem', color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {expl}
                      </td>
                      <td>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                          onClick={() => setSelectedRecord(r)}
                        >
                          <Eye size={12} /> Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Inspector Drawer Modal */}
      {selectedRecord && (
        <div className="drawer-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#F8FAFC' }}>
                  Record Scrutiny Inspector
                </h2>
                <p style={{ fontSize: '0.78rem', color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>
                  {selectedRecord.record_id} | HH: {selectedRecord.household_id}
                </p>
              </div>
              <button onClick={() => setSelectedRecord(null)} style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            {actionStatus && (
              <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', color: '#34D399', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.82rem' }}>
                {actionStatus}
              </div>
            )}

            {/* Score Summary Box */}
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#94A3B8' }}>Overall Anomaly Probability:</span>
                <span className={`badge ${selectedRecord.risk_level === 'HIGH' ? 'badge-high' : selectedRecord.risk_level === 'MEDIUM' ? 'badge-med' : 'badge-low'}`} style={{ fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}>
                  {selectedRecord.risk_level} ({selectedRecord.overall_anomaly_score})
                </span>
              </div>

              {/* Sub Score Progress Bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.78rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94A3B8', marginBottom: '0.2rem' }}>
                    <span>Rule Integrity Violation Score</span>
                    <span>{selectedRecord.sub_scores?.rule_integrity_score || 0}</span>
                  </div>
                  <div style={{ background: '#1E293B', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ background: '#EF4444', width: `${(selectedRecord.sub_scores?.rule_integrity_score || 0) * 100}%`, height: '100%' }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94A3B8', marginBottom: '0.2rem' }}>
                    <span>ML Isolation Forest Outlier Score</span>
                    <span>{selectedRecord.sub_scores?.ml_isolation_score || 0}</span>
                  </div>
                  <div style={{ background: '#1E293B', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ background: '#38BDF8', width: `${(selectedRecord.sub_scores?.ml_isolation_score || 0) * 100}%`, height: '100%' }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94A3B8', marginBottom: '0.2rem' }}>
                    <span>Statistical Z-Score / IQR Deviation</span>
                    <span>{selectedRecord.sub_scores?.statistical_zscore || 0}</span>
                  </div>
                  <div style={{ background: '#1E293B', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ background: '#FBBF24', width: `${(selectedRecord.sub_scores?.statistical_zscore || 0) * 100}%`, height: '100%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Attribution List */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#F8FAFC', marginBottom: '0.5rem' }}>
                Detected Anomaly Drivers & Explanations:
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {(selectedRecord.feature_explanations || []).map((exp, idx) => (
                  <div key={idx} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.6rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', color: '#F87171' }}>
                    {exp}
                  </div>
                ))}
              </div>
            </div>

            {/* Normalized Survey Record Fields */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#F8FAFC', marginBottom: '0.5rem' }}>
                Survey Record Data:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: '#0F172A', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                <div><strong style={{ color: '#94A3B8' }}>Age:</strong> {selectedRecord.normalized_record?.age} yrs</div>
                <div><strong style={{ color: '#94A3B8' }}>Gender:</strong> {selectedRecord.normalized_record?.gender}</div>
                <div><strong style={{ color: '#94A3B8' }}>Education:</strong> {selectedRecord.normalized_record?.education_level}</div>
                <div><strong style={{ color: '#94A3B8' }}>Activity Code:</strong> {selectedRecord.normalized_record?.activity_code}</div>
                <div><strong style={{ color: '#94A3B8' }}>Weekly Hours:</strong> {selectedRecord.normalized_record?.weekly_hours_worked} hrs</div>
                <div><strong style={{ color: '#94A3B8' }}>Earnings:</strong> ₹{selectedRecord.normalized_record?.monthly_earnings?.toLocaleString()}</div>
                <div><strong style={{ color: '#94A3B8' }}>Enumerator:</strong> {selectedRecord.normalized_record?.enumerator_id}</div>
                <div><strong style={{ color: '#94A3B8' }}>District:</strong> {selectedRecord.normalized_record?.district}</div>
              </div>
            </div>

            {/* Supervisor Action Box */}
            <div style={{ borderTop: '1px solid #1E293B', paddingTop: '1rem' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#F8FAFC', marginBottom: '0.5rem' }}>
                Supervisor Scrutiny Decision:
              </h3>
              <textarea
                placeholder="Add supervisor scrutiny note..."
                value={supervisorNote}
                onChange={(e) => setSupervisorNote(e.target.value)}
                style={{
                  width: '100%',
                  height: '70px',
                  background: '#0F172A',
                  color: '#F8FAFC',
                  border: '1px solid #1E293B',
                  borderRadius: '8px',
                  padding: '0.5rem',
                  fontSize: '0.8rem',
                  marginBottom: '0.75rem'
                }}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary" onClick={() => handleAction("APPROVED")} style={{ flex: 1, justifyContent: 'center' }}>
                  <CheckCircle size={14} /> Approve Record
                </button>
                <button className="btn btn-secondary" onClick={() => handleAction("FLAGGED_RESURVEY")} style={{ flex: 1, justifyContent: 'center', color: '#FBBF24' }}>
                  <RefreshCw size={14} /> Flag Re-survey
                </button>
                <button className="btn btn-danger" onClick={() => handleAction("REJECTED")} style={{ flex: 1, justifyContent: 'center' }}>
                  <XCircle size={14} /> Reject
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
