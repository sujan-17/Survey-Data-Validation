import React from 'react';
import { AlertTriangle, ShieldCheck, UserX, Activity, FileCheck, ArrowUpRight, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Dashboard({ stats, onNavigateToAnomalies }) {
  if (!stats) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#94A3B8' }}>
        Loading Dashboard Metrics...
      </div>
    );
  }

  const { summary, data_drift_index, drift_status, high_risk_enumerators_count, state_breakdown } = stats;

  return (
    <div>
      {/* Top Banner Notice */}
      <div style={{
        background: 'linear-gradient(90deg, rgba(37, 99, 235, 0.15), rgba(56, 189, 248, 0.05))',
        border: '1px solid rgba(37, 99, 235, 0.3)',
        borderRadius: '12px',
        padding: '0.85rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Activity size={20} color="#38BDF8" />
          <div>
            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#F8FAFC' }}>
              Historical Baseline ML Model Active
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
              Models trained on PLFS 2024 Historical Baseline. Evaluating ongoing PLFS 2025/2026 survey round.
            </div>
          </div>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigateToAnomalies("HIGH")} style={{ fontSize: '0.78rem' }}>
          Inspect Flags <ArrowUpRight size={14} />
        </button>
      </div>

      {/* 4 Key Metrics */}
      <div className="grid-4">
        <div className="card metric-card">
          <div className="metric-icon" style={{ background: 'rgba(37, 99, 235, 0.15)', color: '#38BDF8' }}>
            <FileCheck size={24} />
          </div>
          <div className="metric-info">
            <div className="value">{summary?.total_records?.toLocaleString() || 0}</div>
            <div className="label">Total Records Evaluated</div>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34D399' }}>
            <ShieldCheck size={24} />
          </div>
          <div className="metric-info">
            <div className="value" style={{ color: '#34D399' }}>{summary?.overall_data_quality_score || 0}%</div>
            <div className="label">Data Quality Health Index</div>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#F87171' }}>
            <AlertTriangle size={24} />
          </div>
          <div className="metric-info">
            <div className="value" style={{ color: '#F87171' }}>{summary?.high_risk_anomalies || 0}</div>
            <div className="label">High-Risk Record Anomalies ({summary?.anomaly_rate_pct || 0}%)</div>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#FBBF24' }}>
            <UserX size={24} />
          </div>
          <div className="metric-info">
            <div className="value" style={{ color: '#FBBF24' }}>{high_risk_enumerators_count || 0}</div>
            <div className="label">High Risk Field Enumerators</div>
          </div>
        </div>
      </div>

      {/* Main Visuals Grid */}
      <div className="grid-2">
        {/* State/District Anomaly Breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <TrendingUp size={18} color="#38BDF8" />
              State-Level Anomaly Distribution (PLFS 2025)
            </div>
            <span className="badge badge-med">Active Batch</span>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={state_breakdown || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="state" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: '#0F172A', borderColor: '#334155', color: '#F8FAFC', borderRadius: '8px' }}
                />
                <Bar dataKey="anomalies" name="Flagged Anomalies" fill="#EF4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total_records" name="Total Records" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Data Drift & Health Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header">
              <div className="card-title">
                <Activity size={18} color="#10B981" />
                Temporal Data Drift Index
              </div>
              <span className={`badge ${drift_status === 'STABLE' ? 'badge-low' : 'badge-med'}`}>
                {drift_status}
              </span>
            </div>
            
            <div style={{ textAlign: 'center', margin: '1.5rem 0' }}>
              <div style={{ fontSize: '3rem', fontWeight: '800', color: data_drift_index > 20 ? '#FBBF24' : '#34D399' }}>
                {data_drift_index} <span style={{ fontSize: '1rem', color: '#94A3B8' }}>/ 100</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                Kolmogorov-Smirnov Distance against 2024 Baseline
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: '#94A3B8' }}>Monthly Earnings Distribution</span>
                <span style={{ fontWeight: '700', color: '#34D399' }}>KS: 0.045 (Stable)</span>
              </div>
              <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: '#94A3B8' }}>Weekly Hours Worked</span>
                <span style={{ fontWeight: '700', color: '#34D399' }}>KS: 0.038 (Stable)</span>
              </div>
              <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: '#94A3B8' }}>Demographic Age Shift</span>
                <span style={{ fontWeight: '700', color: '#34D399' }}>KS: 0.029 (Stable)</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.25rem' }}>
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => onNavigateToAnomalies("ALL")}
            >
              Open Full Scrutiny Inspector
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
