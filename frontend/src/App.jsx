import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileSearch, UploadCloud, UserX, Layers, Cpu, GitMerge, FileText, RefreshCw } from 'lucide-react';
import Dashboard from './components/Dashboard';
import DataInspector from './components/DataInspector';
import ValidationWorkbench from './components/ValidationWorkbench';
import EnumeratorIntelligence from './components/EnumeratorIntelligence';
import SchemaManager from './components/SchemaManager';
import ModelStudio from './components/ModelStudio';
import IntegrationRoadmap from './components/IntegrationRoadmap';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardStats, setDashboardStats] = useState(null);
  const [initialRiskFilter, setInitialRiskFilter] = useState('ALL');

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      const data = await res.json();
      setDashboardStats(data);
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const handleNavigateToAnomalies = (riskFilter = 'ALL') => {
    setInitialRiskFilter(riskFilter);
    setActiveTab('inspector');
  };

  return (
    <div className="app-container">
      {/* Top MoSPI Header */}
      <header className="header">
        <div className="brand-badge">
          <div className="brand-logo">NSO</div>
          <div className="brand-text">
            <h1>e-Validate Platform</h1>
            <p>National Statistical Office | MoSPI, Government of India</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={15} /> Overview
          </button>

          <button
            className={`nav-tab ${activeTab === 'inspector' ? 'active' : ''}`}
            onClick={() => setActiveTab('inspector')}
          >
            <FileSearch size={15} /> Data Inspector
          </button>

          <button
            className={`nav-tab ${activeTab === 'workbench' ? 'active' : ''}`}
            onClick={() => setActiveTab('workbench')}
          >
            <UploadCloud size={15} /> Ingestion & OCR Scanner
          </button>

          <button
            className={`nav-tab ${activeTab === 'enumerator' ? 'active' : ''}`}
            onClick={() => setActiveTab('enumerator')}
          >
            <UserX size={15} /> Enumerator Audit
          </button>

          <button
            className={`nav-tab ${activeTab === 'schema' ? 'active' : ''}`}
            onClick={() => setActiveTab('schema')}
          >
            <Layers size={15} /> Schema Mapper
          </button>

          <button
            className={`nav-tab ${activeTab === 'model' ? 'active' : ''}`}
            onClick={() => setActiveTab('model')}
          >
            <Cpu size={15} /> Model Studio
          </button>

          <button
            className={`nav-tab ${activeTab === 'roadmap' ? 'active' : ''}`}
            onClick={() => setActiveTab('roadmap')}
          >
            <GitMerge size={15} /> eSigma Roadmap
          </button>
        </nav>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <a
            href="/api/reports/pdf"
            className="btn btn-secondary"
            style={{ fontSize: '0.78rem' }}
            download
          >
            <FileText size={14} /> PDF Report
          </a>
          <button
            className="btn btn-secondary"
            style={{ padding: '0.45rem', fontSize: '0.78rem' }}
            onClick={fetchDashboardStats}
            title="Refresh Data"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </header>

      {/* Main Tab Content Area */}
      <main className="content-area">
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={dashboardStats}
            onNavigateToAnomalies={handleNavigateToAnomalies}
          />
        )}

        {activeTab === 'inspector' && (
          <DataInspector initialRiskFilter={initialRiskFilter} />
        )}

        {activeTab === 'workbench' && (
          <ValidationWorkbench onValidationCompleted={fetchDashboardStats} />
        )}

        {activeTab === 'enumerator' && (
          <EnumeratorIntelligence />
        )}

        {activeTab === 'schema' && (
          <SchemaManager />
        )}

        {activeTab === 'model' && (
          <ModelStudio />
        )}

        {activeTab === 'roadmap' && (
          <IntegrationRoadmap />
        )}
      </main>
    </div>
  );
}
