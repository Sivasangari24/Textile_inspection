import React, { useState, useEffect } from 'react';
import {
  Layers,
  RotateCw,
  Save,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import Modal from '../../components/Modal';
import api from '../../services/api';

const YARN_TYPES = [
  'Ring Spun Combed',
  'Ring Spun Carded',
  'Open-End Rotor',
  'Vortex / Air Jet',
  'Filament Yarn',
  'Texturized Yarn',
  'Slub Yarn',
  'Melange Yarn',
  'Other',
];

const STATUS_OPTIONS = ['Approved', 'Rejected', 'Pending'];

const YarnInspectionModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const isEdit = !!initialData;

  const [formData, setFormData] = useState({
    yarnInspectionId: '',
    yarnType: 'Ring Spun Combed',
    yarnMaterial: '100% Long-Staple Combed Cotton',
    yarnCount: '40s Ne Compact',
    yarnColor: 'Raw Greige White',
    lotNumber: 'LOT-Y-2026',
    supplierName: 'Apex Spinning Mills Ltd',
    supplierDetails: 'Unit 2, ISO 9001:2015',
    yarnStrength: 19.5, // RKM / cN/tex
    yarnUniformity: 11.5, // CVm%
    hairinessIndex: 4.2,
    defectsObservations: 'Uniform twist per inch, minimal neps (< 20/km), no thick/thin slubs.',
    inspectionDate: new Date().toISOString().split('T')[0],
    status: 'Approved',
    inspectorRemarks: 'Tenacity and Uster statistics meet tier 1 warp weaving requirements.',
    inspectorName: 'Elena Rostova',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchNextId = async () => {
    try {
      const res = await api.get('/yarn-inspections/next-id');
      if (res.data?.nextId) {
        setFormData((prev) => ({ ...prev, yarnInspectionId: res.data.nextId }));
      }
    } catch (err) {
      console.warn('Could not auto-generate yarn ID:', err.message);
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        yarnInspectionId: initialData.yarnInspectionId || '',
        yarnType: initialData.yarnType || 'Ring Spun Combed',
        yarnMaterial: initialData.yarnMaterial || '',
        yarnCount: initialData.yarnCount || '',
        yarnColor: initialData.yarnColor || '',
        lotNumber: initialData.lotNumber || '',
        supplierName: initialData.supplierName || '',
        supplierDetails: initialData.supplierDetails || '',
        yarnStrength: initialData.yarnStrength || 18.0,
        yarnUniformity: initialData.yarnUniformity || 12.0,
        hairinessIndex: initialData.hairinessIndex || 4.2,
        defectsObservations: initialData.defectsObservations || '',
        inspectionDate: initialData.inspectionDate
          ? new Date(initialData.inspectionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        status: initialData.status || 'Approved',
        inspectorRemarks: initialData.inspectorRemarks || '',
        inspectorName: initialData.inspectorName || 'Elena Rostova',
      });
    } else {
      setFormData({
        yarnInspectionId: '',
        yarnType: 'Ring Spun Combed',
        yarnMaterial: '100% Long-Staple Combed Cotton',
        yarnCount: '40s Ne Compact',
        yarnColor: 'Raw Greige White',
        lotNumber: 'LOT-Y-2026',
        supplierName: 'Apex Spinning Mills Ltd',
        supplierDetails: 'Unit 2, ISO 9001:2015',
        yarnStrength: 19.5,
        yarnUniformity: 11.5,
        hairinessIndex: 4.2,
        defectsObservations: 'Uniform twist per inch, minimal neps (< 20/km), no thick/thin slubs.',
        inspectionDate: new Date().toISOString().split('T')[0],
        status: 'Approved',
        inspectorRemarks: 'Tenacity and Uster statistics meet tier 1 warp weaving requirements.',
        inspectorName: 'Elena Rostova',
      });
      fetchNextId();
    }
    setError('');
  }, [initialData, isOpen]);

  // Dynamic automatic status advisor
  const handleQualityChange = (field, val) => {
    const num = Math.max(0, Number(val) || 0);
    const updated = { ...formData, [field]: num };

    if (field === 'yarnStrength' || field === 'yarnUniformity') {
      if (updated.yarnStrength < 14 || updated.yarnUniformity > 16) {
        updated.status = 'Rejected';
      } else if (updated.yarnStrength >= 17 && updated.yarnUniformity <= 13) {
        updated.status = 'Approved';
      }
    }
    setFormData(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.yarnMaterial.trim()) {
      setError('Yarn material is required');
      return;
    }
    if (!formData.yarnCount.trim()) {
      setError('Yarn count is required');
      return;
    }
    if (!formData.supplierName.trim()) {
      setError('Supplier name is required');
      return;
    }
    if (!formData.inspectorName.trim()) {
      setError('Inspector name is required');
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/yarn-inspections/${initialData._id}`, formData);
      } else {
        await api.post('/yarn-inspections', formData);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving yarn inspection record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Yarn Inspection: ${initialData.yarnInspectionId}` : 'New Pre-Production Yarn Quality Inspection'}
      subtitle="Audit yarn tenacity (RKM), uniformity (CVm%), hairiness index, and supplier lot credentials"
      maxWidth="720px"
    >
      {error && (
        <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '13px', marginBottom: '18px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Top Identification Row */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Yarn Inspection ID *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="form-control"
                value={formData.yarnInspectionId}
                onChange={(e) => setFormData({ ...formData, yarnInspectionId: e.target.value.toUpperCase() })}
                required
                style={{ fontFamily: 'monospace', fontWeight: '700' }}
              />
              {!isEdit && (
                <button
                  type="button"
                  onClick={fetchNextId}
                  className="btn btn-secondary btn-sm"
                  title="Generate Unique Yarn ID"
                >
                  <RotateCw size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Spinning Type *</label>
            <select
              className="form-select"
              value={formData.yarnType}
              onChange={(e) => setFormData({ ...formData, yarnType: e.target.value })}
              required
            >
              {YARN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Yarn Material & Yarn Count */}
        <div className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label className="form-label">Yarn Material Composition *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 100% Giza Combed Ring-Spun Cotton"
              value={formData.yarnMaterial}
              onChange={(e) => setFormData({ ...formData, yarnMaterial: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Count (Ne / Nm / Denier) *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 40s Ne Compact"
              value={formData.yarnCount}
              onChange={(e) => setFormData({ ...formData, yarnCount: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Yarn Colour, Lot Number, Supplier Details */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Yarn Colour *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Raw Greige White"
              value={formData.yarnColor}
              onChange={(e) => setFormData({ ...formData, yarnColor: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Lot / Batch No *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. LOT-GZ-8821"
              value={formData.lotNumber}
              onChange={(e) => setFormData({ ...formData, lotNumber: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Supplier / Mill Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Nile Valley Spinners Ltd"
              value={formData.supplierName}
              onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Physical Quality Parameters */}
        <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', margin: '8px 0 16px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b', marginBottom: '10px' }}>
            🔬 Uster Physical Tenacity & Uniformity Metrics
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Yarn Strength (RKM / cN/tex) *</label>
              <input
                type="number"
                step="0.1"
                min="1"
                className="form-control"
                value={formData.yarnStrength}
                onChange={(e) => handleQualityChange('yarnStrength', e.target.value)}
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b' }}>Benchmark &gt; 16.0 cN/tex</span>
            </div>

            <div className="form-group">
              <label className="form-label">Uniformity CVm (%) *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="form-control"
                value={formData.yarnUniformity}
                onChange={(e) => handleQualityChange('yarnUniformity', e.target.value)}
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b' }}>Benchmark &lt; 13.5% CVm</span>
            </div>

            <div className="form-group">
              <label className="form-label">Hairiness Index (H)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="form-control"
                value={formData.hairinessIndex}
                onChange={(e) => setFormData({ ...formData, hairinessIndex: Number(e.target.value) })}
              />
              <span style={{ fontSize: '11px', color: '#64748b' }}>Target &lt; 5.5</span>
            </div>
          </div>
        </div>

        {/* Defects & Observations */}
        <div className="form-group">
          <label className="form-label">Yarn Defects & Physical Observations</label>
          <input
            type="text"
            className="form-control"
            placeholder="Neps count per 1000m, slub occurrences, twist per inch (TPI) uniformity..."
            value={formData.defectsObservations}
            onChange={(e) => setFormData({ ...formData, defectsObservations: e.target.value })}
          />
        </div>

        {/* Date, Inspector, Status */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Inspection Date *</label>
            <input
              type="date"
              className="form-control"
              value={formData.inspectionDate}
              onChange={(e) => setFormData({ ...formData, inspectionDate: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Inspector Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Elena Rostova"
              value={formData.inspectorName}
              onChange={(e) => setFormData({ ...formData, inspectorName: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Inspection Status *</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Remarks */}
        <div className="form-group">
          <label className="form-label">Inspector Remarks & Action Directive</label>
          <textarea
            rows="2"
            className="form-control"
            placeholder="Approved for warping beam, rejected due to low tenacity, or quarantine for secondary testing..."
            value={formData.inspectorRemarks}
            onChange={(e) => setFormData({ ...formData, inspectorRemarks: e.target.value })}
          />
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            <Save size={16} />
            <span>{loading ? 'Saving Record...' : isEdit ? 'Update Yarn Inspection' : 'Save Yarn Inspection'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default YarnInspectionModal;

