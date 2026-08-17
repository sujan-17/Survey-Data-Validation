import React from 'react';
import { Server, GitMerge, ShieldCheck, CheckSquare, ArrowRight, Cloud, Lock } from 'lucide-react';

export default function IntegrationRoadmap() {
  return (
    <div>
      {/* Header Banner */}
      <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid #6366F1' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <GitMerge size={24} color="#6366F1" />
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#F8FAFC' }}>
              eSigma Platform & MoSPI Data Ecosystem Integration Roadmap
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
              Technical architecture and phased rollout plan for integrating the Intelligent Survey Data Validation Platform into MoSPI's central eSigma infrastructure and e-Sankhyiki dissemination portal.
            </p>
          </div>
        </div>
      </div>

      {/* Integration Architecture Visual */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="card-header">
          <div className="card-title">
            <Server size={18} color="#38BDF8" />
            Target MoSPI Enterprise Data Architecture
          </div>
        </div>

        <div style={{ background: '#0F172A', padding: '1.5rem', borderRadius: '12px', border: '1px solid #1E293B' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', textAlign: 'center' }}>
            
            <div style={{ background: '#1E293B', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #334155', minWidth: '160px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#38BDF8' }}>CAPI Tool</div>
              <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '0.25rem' }}>Field Enumerator Tablets</div>
            </div>

            <ArrowRight size={20} color="#64748B" />

            <div style={{ background: '#1E293B', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #2563EB', minWidth: '180px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#60A5FA' }}>eSigma Gateway</div>
              <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '0.25rem' }}>Real-time API Ingestion</div>
            </div>

            <ArrowRight size={20} color="#64748B" />

            <div style={{ background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.3), rgba(16, 185, 129, 0.3))', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #10B981', minWidth: '220px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#34D399' }}>NSO e-Validate ML Engine</div>
              <div style={{ fontSize: '0.72rem', color: '#F8FAFC', marginTop: '0.25rem' }}>Probabilistic & Anomaly Checks</div>
            </div>

            <ArrowRight size={20} color="#64748B" />

            <div style={{ background: '#1E293B', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #334155', minWidth: '180px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#FBBF24' }}>HSD Supervisors</div>
              <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '0.25rem' }}>Interactive Scrutiny Hub</div>
            </div>

            <ArrowRight size={20} color="#64748B" />

            <div style={{ background: '#1E293B', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #334155', minWidth: '160px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#A78BFA' }}>e-Sankhyiki</div>
              <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '0.25rem' }}>Public Data Portal</div>
            </div>

          </div>
        </div>
      </div>

      {/* Phased Roadmap & Security Grid */}
      <div className="grid-2">
        
        {/* Phased Timeline */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <GitMerge size={18} color="#FBBF24" />
              Phased Implementation Timeline
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            <div style={{ borderLeft: '3px solid #2563EB', paddingLeft: '0.85rem' }}>
              <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#60A5FA' }}>
                Phase 1: Standalone Deployment & Historical Model Training (Months 1–3)
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                Deploy NSO e-Validate as a standalone cloud microservice. Train baseline Isolation Forest & GMM models on PLFS 2024–2025 datasets. Enable supervisor file uploads and OCR paper form scans.
              </div>
            </div>

            <div style={{ borderLeft: '3px solid #F59E0B', paddingLeft: '0.85rem' }}>
              <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#FBBF24' }}>
                Phase 2: Real-time CAPI API Webhook & Supervisor Workbench (Months 4–6)
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                Integrate eSigma REST API webhooks. Automatically run anomaly checks on incoming CAPI tablet submissions before committing records to the primary database.
              </div>
            </div>

            <div style={{ borderLeft: '3px solid #10B981', paddingLeft: '0.85rem' }}>
              <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#34D399' }}>
                Phase 3: e-Sankhyiki Integration & National Rollout (Months 7–12)
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                Scale platform across ASI (Annual Survey of Industries), HCES (Household Consumption Expenditure Survey), and NSS surveys. Export clean sanitized statistical data directly to the e-Sankhyiki portal.
              </div>
            </div>

          </div>
        </div>

        {/* Government Data Security & Compliance */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <ShieldCheck size={18} color="#10B981" />
              Govt. of India Security & Data Governance
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            
            <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
              <Lock size={16} color="#34D399" />
              <div>
                <strong style={{ color: '#F8FAFC' }}>MeitY Cloud Readiness:</strong> Built using containerized open-source tech (Docker, Python FastAPI, React) ready for GI Cloud (MeghRaj).
              </div>
            </div>

            <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
              <ShieldCheck size={16} color="#34D399" />
              <div>
                <strong style={{ color: '#F8FAFC' }}>Role-Based Access Control (RBAC):</strong> Granular permissions for Field Enumerators, Field Supervisors, Data Supervisors, and HSD Senior Officials.
              </div>
            </div>

            <div style={{ background: '#0F172A', padding: '0.75rem', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
              <CheckSquare size={16} color="#34D399" />
              <div>
                <strong style={{ color: '#F8FAFC' }}>Data Confidentiality:</strong> Complete anonymization of personally identifiable information (PII) before model training pass.
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
