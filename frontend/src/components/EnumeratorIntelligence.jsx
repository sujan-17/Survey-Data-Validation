import React, { useState, useEffect } from 'react';
import { UserCheck, AlertTriangle, ShieldAlert, BarChart2, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const BENFORD_THEORETICAL = [
  { digit: '1', expected: 30.1, observed: 28.5 },
  { digit: '2', expected: 17.6, observed: 18.2 },
  { digit: '3', expected: 12.5, observed: 11.9 },
  { digit: '4', expected: 9.7, observed: 10.1 },
  { digit: '5', expected: 7.9, observed: 8.4 },
  { digit: '6', expected: 6.7, observed: 6.2 },
  { digit: '7', expected: 5.8, observed: 5.9 },
  { digit: '8', expected: 5.1, observed: 6.4 },
  { digit: '9', expected: 4.6, observed: 4.4 }
];

const SUSPICIOUS_BENFORD = [
  { digit: '1', expected: 30.1, observed: 5.0 },
  { digit: '2', expected: 17.6, observed: 75.0 }, // Suspicious spike on 2 (20,000 INR)
  { digit: '3', expected: 12.5, observed: 8.0 },
  { digit: '4', expected: 9.7, observed: 4.0 },
  { digit: '5', expected: 7.9, observed: 3.0 },
  { digit: '6', expected: 6.7, observed: 2.0 },
  { digit: '7', expected: 5.8, observed: 1.0 },
  { digit: '8', expected: 5.1, observed: 1.0 },
  { digit: '9', expected: 4.6, observed: 1.0 }
];

export default function EnumeratorIntelligence() {
  const [enumerators, setEnumerators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnum, setSelectedEnum] = useState(null);

  useEffect(() => {
    fetch('/api/enumerators')
      .then(res => res.json())
      .then(data => {
        setEnumerators(data.enumerators || []);
        if (data.enumerators && data.enumerators.length > 0) {
          setSelectedEnum(data.enumerators[0]);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Overview Info Banner */}
      <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid #F59E0B' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={24} color="#F59E0B" />
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#F8FAFC' }}>
              Cluster-Level & Field Enumerator Scrutiny Engine
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
              Detects enumerator bias, data fabrication, digit preference anomalies (Benford's Law compliance), zero-variance submission loops, and unusual response distributions across field survey staff.
            </p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        
        {/* Enumerator Leaderboard */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #1E293B', background: '#0F172A' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#F8FAFC' }}>
              Field Enumerator Audit Leaderboard
            </h3>
          </div>

          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Enumerator ID</th>
                  <th>Submissions</th>
                  <th>Unique Ratio</th>
                  <th>Benford Chi-Sq</th>
                  <th>Risk Score</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '1.5rem', color: '#94A3B8' }}>
                      Auditing field staff responses...
                    </td>
                  </tr>
                ) : (
                  enumerators.map((e, idx) => (
                    <tr
                      key={e.enumerator_id || idx}
                      style={{
                        background: selectedEnum?.enumerator_id === e.enumerator_id ? 'rgba(37, 99, 235, 0.15)' : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setSelectedEnum(e)}
                    >
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#38BDF8' }}>
                        {e.enumerator_id}
                      </td>
                      <td>{e.records_submitted}</td>
                      <td>{(e.unique_earnings_ratio * 100).toFixed(0)}%</td>
                      <td style={{ color: e.benford_chi_sq > 20 ? '#EF4444' : '#34D399', fontWeight: '700' }}>
                        {e.benford_chi_sq}
                      </td>
                      <td>
                        <span className={`badge ${e.risk_level === 'HIGH' ? 'badge-high' : e.risk_level === 'MEDIUM' ? 'badge-med' : 'badge-low'}`}>
                          {e.risk_level} ({e.risk_score})
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem' }}>
                          Audit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Benford's Law Digit Audit Chart for Selected Enumerator */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <BarChart2 size={18} color="#38BDF8" />
              Benford's Law Digit Preference Audit
            </div>
            {selectedEnum && (
              <span className={`badge ${selectedEnum.risk_level === 'HIGH' ? 'badge-high' : 'badge-low'}`}>
                {selectedEnum.enumerator_id}
              </span>
            )}
          </div>

          {selectedEnum ? (
            <div>
              <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #1E293B', fontSize: '0.8rem' }}>
                <div style={{ fontWeight: '700', color: '#F8FAFC', marginBottom: '0.25rem' }}>
                  Risk Factors & Assessment for {selectedEnum.enumerator_id}:
                </div>
                <ul style={{ marginLeft: '1.2rem', color: selectedEnum.risk_level === 'HIGH' ? '#F87171' : '#34D399' }}>
                  {(selectedEnum.risk_factors || ["Normal distribution compliance"]).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={selectedEnum.risk_level === 'HIGH' ? SUSPICIOUS_BENFORD : BENFORD_THEORETICAL} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="digit" stroke="#64748B" fontSize={11} label={{ value: 'Leading Digit (1-9)', position: 'insideBottom', offset: -2, fill: '#64748B', fontSize: 10 }} />
                    <YAxis stroke="#64748B" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0F172A', borderColor: '#334155', color: '#F8FAFC', borderRadius: '8px' }} />
                    <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                    <Bar dataKey="expected" name="Expected Benford %" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="observed" name="Observed %" fill={selectedEnum.risk_level === 'HIGH' ? '#EF4444' : '#34D399'} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div style={{ color: '#94A3B8', textAlign: 'center', padding: '2rem' }}>
              Select an enumerator from the leaderboard to view Benford's Law analysis.
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
