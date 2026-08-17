import React, { useState, useEffect } from 'react';
import { Layers, Plus, Save, CheckCircle, FileCode, Edit, ArrowRight } from 'lucide-react';

export default function SchemaManager() {
  const [schemas, setSchemas] = useState([]);
  const [selectedSchemaId, setSelectedSchemaId] = useState('plfs_2024');
  const [activeSchemaDetails, setActiveSchemaDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null);

  // New field modal state
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('categorical');
  const [newFieldValues, setNewFieldValues] = useState('No, Hybrid Remote, Full Remote');

  const fetchSchemas = async () => {
    try {
      const res = await fetch('/api/schemas');
      const data = await res.json();
      setSchemas(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSchemaDetails = async (sId) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/schemas/${sId}`);
      const data = await res.json();
      setActiveSchemaDetails(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemas();
    fetchSchemaDetails(selectedSchemaId);
  }, [selectedSchemaId]);

  const handleAddField = () => {
    if (!newFieldName || !activeSchemaDetails) return;
    
    const vals = newFieldValues.split(',').map(s => s.trim()).filter(Boolean);
    const updated = { ...activeSchemaDetails };
    if (!updated.fields) updated.fields = {};
    
    updated.fields[newFieldName] = {
      type: newFieldType,
      label: newFieldLabel || newFieldName,
      required: false,
      allowed_values: vals.length > 0 ? vals : undefined
    };
    
    setActiveSchemaDetails(updated);
    setNewFieldName('');
    setNewFieldLabel('');
  };

  const handleSaveSchema = async () => {
    if (!activeSchemaDetails) return;
    try {
      const res = await fetch('/api/schemas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schema_id: selectedSchemaId,
          ...activeSchemaDetails
        })
      });
      const data = await res.json();
      setSaveStatus("Schema updated successfully! Year-over-Year survey rules re-harmonized.");
      setTimeout(() => setSaveStatus(null), 3000);
      fetchSchemas();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      {/* Overview Notice */}
      <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid #38BDF8' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Layers size={24} color="#38BDF8" />
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#F8FAFC' }}>
              Year-over-Year Survey Questionnaire & Schema Adaptability Engine
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
              Official surveys evolve year to year with new questions, modified activity codes, or renamed attributes. This module harmonizes questionnaire schema definitions without breaking pre-trained ML baseline models.
            </p>
          </div>
        </div>
      </div>

      {saveStatus && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', color: '#34D399', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={16} /> {saveStatus}
        </div>
      )}

      <div className="grid-2">
        
        {/* Schema Selector List */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <FileCode size={18} color="#2563EB" />
              Registered Survey Round Schemas
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {schemas.map(s => (
              <div
                key={s.schema_id}
                onClick={() => setSelectedSchemaId(s.schema_id)}
                style={{
                  background: selectedSchemaId === s.schema_id ? 'rgba(37, 99, 235, 0.15)' : '#0F172A',
                  border: `1px solid ${selectedSchemaId === s.schema_id ? '#2563EB' : '#1E293B'}`,
                  borderRadius: '10px',
                  padding: '0.85rem 1rem',
                  cursor: 'pointer',
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#F8FAFC' }}>
                    {s.survey_name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                    Version {s.version} | {s.field_count} Question Fields Defined
                  </div>
                </div>
                <ArrowRight size={16} color={selectedSchemaId === s.schema_id ? '#38BDF8' : '#64748B'} />
              </div>
            ))}
          </div>

          {/* Add Question Field Builder */}
          <div style={{ borderTop: '1px solid #1E293B', marginTop: '1.25rem', paddingTop: '1.25rem' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#F8FAFC', marginBottom: '0.5rem' }}>
              Add New Question / Attribute to {selectedSchemaId}:
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <input
                type="text"
                placeholder="Attribute Identifier (e.g. telework_status)"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                style={{ background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
              />
              <input
                type="text"
                placeholder="Question Label (e.g. Telework / Remote Work Status)"
                value={newFieldLabel}
                onChange={(e) => setNewFieldLabel(e.target.value)}
                style={{ background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
              />
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value)}
                style={{ background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
              >
                <option value="categorical">Categorical</option>
                <option value="integer">Integer</option>
                <option value="float">Float</option>
                <option value="string">Text String</option>
              </select>
              <input
                type="text"
                placeholder="Allowed Values (comma separated)"
                value={newFieldValues}
                onChange={(e) => setNewFieldValues(e.target.value)}
                style={{ background: '#0F172A', color: '#F8FAFC', border: '1px solid #1E293B', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem' }}
              />

              <button className="btn btn-secondary" onClick={handleAddField} style={{ marginTop: '0.25rem', justifyContent: 'center' }}>
                <Plus size={14} /> Add Question to Schema
              </button>
            </div>
          </div>

        </div>

        {/* Schema Fields Inspector */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Edit size={18} color="#34D399" />
              Questionnaire Field Definitions ({selectedSchemaId})
            </div>
            <button className="btn btn-primary" onClick={handleSaveSchema} style={{ fontSize: '0.78rem' }}>
              <Save size={14} /> Save Schema Changes
            </button>
          </div>

          {loading ? (
            <div style={{ color: '#94A3B8', textAlign: 'center', padding: '2rem' }}>
              Loading Schema Details...
            </div>
          ) : (
            <div className="table-container" style={{ maxHeight: '520px', overflowY: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Field Identifier</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Validation Boundary / Allowed Values</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(activeSchemaDetails?.fields || {}).map(([fKey, fSpec]) => (
                    <tr key={fKey}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: '#38BDF8' }}>
                        {fKey}
                        <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 'normal' }}>
                          {fSpec.label}
                        </div>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{fSpec.type}</td>
                      <td>
                        <span className={`badge ${fSpec.required ? 'badge-high' : 'badge-low'}`}>
                          {fSpec.required ? 'MANDATORY' : 'OPTIONAL'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.75rem', color: '#94A3B8', maxWidth: '240px' }}>
                        {fSpec.allowed_values ? (
                          <span>Values: {fSpec.allowed_values.slice(0, 4).join(', ')}{fSpec.allowed_values.length > 4 ? '...' : ''}</span>
                        ) : fSpec.min !== undefined ? (
                          <span>Range: [{fSpec.min} to {fSpec.max}]</span>
                        ) : (
                          <span>Any valid {fSpec.type}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
