import React, { useState } from 'react';
import { Upload, FileText, Camera, Zap, CheckCircle2, AlertCircle, ShieldAlert, FileSpreadsheet } from 'lucide-react';

export default function ValidationWorkbench({ onValidationCompleted }) {
  const [activeTab, setActiveTab] = useState('ocr'); // 'batch', 'ocr', 'realtime'
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // OCR Form State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Realtime Payload Form State
  const [realtimeForm, setRealtimeForm] = useState({
    record_id: "PLFS-STREAM-901",
    household_id: "HH-2025-0811",
    person_id: 1,
    state: "Maharashtra",
    district: "Mumbai",
    sector: "Urban",
    gender: "Male",
    age: 8,
    marital_status: "Never Married",
    education_level: "Primary",
    activity_code: 31,
    weekly_hours_worked: 55,
    monthly_earnings: 65000,
    enumerator_id: "ENUM-901",
    survey_date: "2025-08-16",
    schema_id: "plfs_2025"
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleOCRSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setLoading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('schema_id', 'plfs_2025');

      const res = await fetch('/api/ingest/ocr', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      setResult(data);
      if (onValidationCompleted) onValidationCompleted();
    } catch (err) {
      console.error("OCR Ingestion Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setLoading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('schema_id', 'plfs_2025');

      const res = await fetch('/api/ingest/batch', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      setResult(data);
      if (onValidationCompleted) onValidationCompleted();
    } catch (err) {
      console.error("Batch Ingestion Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRealtimeSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/ingest/realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(realtimeForm)
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error("Realtime API Ingestion Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Tab Controls */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid #1E293B', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
          
          <button
            className={`btn ${activeTab === 'ocr' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setActiveTab('ocr'); setResult(null); }}
          >
            <Camera size={16} /> Paper Survey Form OCR (Non-Digital)
          </button>

          <button
            className={`btn ${activeTab === 'batch' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setActiveTab('batch'); setResult(null); }}
          >
            <FileSpreadsheet size={16} /> Digital Batch Upload (CSV / XLS)
          </button>

          <button
            className={`btn ${activeTab === 'realtime' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setActiveTab('realtime'); setResult(null); }}
          >
            <Zap size={16} /> CAPI Realtime API Stream
          </button>
        </div>

        {/* TAB 1: OCR PAPER FORM SCAN */}
        {activeTab === 'ocr' && (
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#F8FAFC' }}>
                Scanned Paper Survey Form OCR Extraction & Scrutiny
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>
                Upload a photograph or scanned image of a physical PLFS paper survey sheet. The vision engine parses handwritten/printed values and runs instant integrity & ML anomaly scoring.
              </p>
            </div>

            <form onSubmit={handleOCRSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              
              {/* File Upload Box */}
              <div>
                <div style={{
                  border: '2px dashed #334155',
                  borderRadius: '12px',
                  padding: '2rem',
                  textAlign: 'center',
                  background: '#0F172A',
                  cursor: 'pointer'
                }}>
                  <Camera size={36} color="#38BDF8" style={{ marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#F8FAFC' }}>
                    Click or Drag Photo of Filled Survey Form
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                    Supports JPG, PNG, scanned PDF forms
                  </div>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#94A3B8' }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!selectedFile || loading}
                  style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}
                >
                  {loading ? "Parsing Vision Form & Evaluating..." : "Run OCR Vision Extraction & Validation"}
                </button>
              </div>

              {/* Preview Box */}
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                {previewUrl ? (
                  <img src={previewUrl} alt="Survey Form Scan" style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '8px', objectFit: 'contain' }} />
                ) : (
                  <div style={{ color: '#64748B', fontSize: '0.8rem', textAlign: 'center' }}>
                    Upload an image to see scanned paper form preview with OCR field bounding boxes
                  </div>
                )}
              </div>

            </form>
          </div>
        )}

        {/* TAB 2: DIGITAL BATCH UPLOAD */}
        {activeTab === 'batch' && (
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#F8FAFC' }}>
                Digital Batch File Validation Upload
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>
                Upload monthly or quarterly survey batch files exported from eSigma or CAPI databases.
              </p>
            </div>

            <form onSubmit={handleBatchSubmit} style={{ maxWidth: '600px' }}>
              <div style={{
                border: '2px dashed #334155',
                borderRadius: '12px',
                padding: '2rem',
                textAlign: 'center',
                background: '#0F172A',
                marginBottom: '1rem'
              }}>
                <FileSpreadsheet size={36} color="#2563EB" style={{ marginBottom: '0.5rem' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#F8FAFC' }}>
                  Select Survey Data Batch File
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                  Supports CSV, XLSX, Excel, JSON formats
                </div>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls,.json"
                  onChange={handleFileChange}
                  style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#94A3B8' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={!selectedFile || loading}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {loading ? "Processing Batch Records..." : "Upload & Validate Data Batch"}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: REALTIME CAPI STREAM API SIMULATOR */}
        {activeTab === 'realtime' && (
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#F8FAFC' }}>
                Live CAPI Enumerator REST API Stream Simulator
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>
                Simulate a live CAPI tablet survey upload coming in real-time from an enumerator in the field.
              </p>
            </div>

            <form onSubmit={handleRealtimeSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', marginBottom: '0.2rem' }}>Respondent Age</label>
                  <input
                    type="number"
                    value={realtimeForm.age}
                    onChange={(e) => setRealtimeForm({ ...realtimeForm, age: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', marginBottom: '0.2rem' }}>Education Level</label>
                  <select
                    value={realtimeForm.education_level}
                    onChange={(e) => setRealtimeForm({ ...realtimeForm, education_level: e.target.value })}
                    style={{ width: '100%', background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
                  >
                    <option value="Primary">Primary</option>
                    <option value="Secondary">Secondary</option>
                    <option value="Higher Secondary">Higher Secondary</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Post Graduate & Above">Post Graduate & Above</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', marginBottom: '0.2rem' }}>Activity Code</label>
                  <input
                    type="number"
                    value={realtimeForm.activity_code}
                    onChange={(e) => setRealtimeForm({ ...realtimeForm, activity_code: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', marginBottom: '0.2rem' }}>Weekly Hours Worked</label>
                  <input
                    type="number"
                    value={realtimeForm.weekly_hours_worked}
                    onChange={(e) => setRealtimeForm({ ...realtimeForm, weekly_hours_worked: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', marginBottom: '0.2rem' }}>Monthly Earnings (INR)</label>
                  <input
                    type="number"
                    value={realtimeForm.monthly_earnings}
                    onChange={(e) => setRealtimeForm({ ...realtimeForm, monthly_earnings: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', marginBottom: '0.2rem' }}>Enumerator ID</label>
                  <input
                    type="text"
                    value={realtimeForm.enumerator_id}
                    onChange={(e) => setRealtimeForm({ ...realtimeForm, enumerator_id: e.target.value })}
                    style={{ width: '100%', background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Zap size={14} /> {loading ? "Ingesting Stream..." : "Simulate Realtime Ingestion Payload"}
              </button>
            </form>
          </div>
        )}

      </div>

      {/* RESULTS DISPLAY PANEL */}
      {result && (
        <div className="card" style={{ border: '1px solid #38BDF8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <CheckCircle2 size={20} color="#34D399" />
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#F8FAFC' }}>
              Validation & Scrutiny Result:
            </h3>
          </div>

          {result.ocr_result && (
            <div style={{ background: '#0F172A', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #1E293B' }}>
              <div style={{ fontWeight: '700', color: '#38BDF8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                OCR Vision Extraction Confidence Metrics (Paper Form Scan):
              </div>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.78rem' }}>
                <div>Average OCR Confidence: <strong>{result.ocr_result.ocr_average_confidence}%</strong></div>
                {Object.entries(result.ocr_result.field_confidences || {}).map(([k, v]) => (
                  <div key={k} style={{ color: v < 85 ? '#FBBF24' : '#94A3B8' }}>
                    {k}: <strong>{v}%</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.validation_evaluation && (
            <div style={{ background: '#0F172A', padding: '1rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: '700', color: '#F8FAFC' }}>
                  Record ID: {result.validation_evaluation.record_id}
                </span>
                <span className={`badge ${result.validation_evaluation.risk_level === 'HIGH' ? 'badge-high' : 'badge-low'}`}>
                  {result.validation_evaluation.risk_level} Risk ({result.validation_evaluation.overall_anomaly_score})
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>
                <strong>Flags / Drivers:</strong>
                <ul style={{ marginLeft: '1.2rem', marginTop: '0.3rem' }}>
                  {(result.validation_evaluation.feature_explanations || []).map((exp, i) => (
                    <li key={i} style={{ color: '#F87171' }}>{exp}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {result.summary && (
            <div style={{ fontSize: '0.85rem', color: '#34D399' }}>
              Batch process complete! Ingested {result.records_processed} records. High risk anomalies flagged: {result.summary.high_risk_anomalies}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
