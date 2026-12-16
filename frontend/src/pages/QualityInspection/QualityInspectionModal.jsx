import React, { useState, useEffect } from 'react';
import {
  Upload,
  RotateCw,
  Save,
  CheckCircle2,
  XCircle,
  Sliders,
  X,
  Info,
} from 'lucide-react';
import Modal from '../../components/Modal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const computeASTM = (data) => {
  const lengthMeters = Number(data.fabricLengthInspected) || 0;
  const widthInches = Number(data.fabricWidthInches) || 58;
  const d1 = Math.max(0, Number(data.defects1Pt) || 0);
  const d2 = Math.max(0, Number(data.defects2Pt) || 0);
  const d3 = Math.max(0, Number(data.defects3Pt) || 0);
  const d4 = Math.max(0, Number(data.defects4Pt) || 0);

  const totalPenaltyPoints = d1 * 1 + d2 * 2 + d3 * 3 + d4 * 4;
  const lengthYards = lengthMeters * 1.0936133;
  const fourPointScore =
    lengthYards > 0 && widthInches > 0
      ? Math.round(((totalPenaltyPoints * 3600) / (lengthYards * widthInches)) * 10) / 10
      : 0;

  const maxAllowedScore = Number(data.maxAllowedScore) || 28;
  const maxShrinkageLimit = Number(data.maxShrinkageLimit) || 3.0;
  const minColorFastnessLimit = Number(data.minColorFastnessLimit) || 3.5;

  const hasShrinkage = data.shrinkagePercent !== '' && data.shrinkagePercent !== undefined;
  const hasFastness = data.colorFastness !== '' && data.colorFastness !== undefined;

  const passesScore = fourPointScore <= maxAllowedScore;
  const passesShrinkage = !hasShrinkage || Number(data.shrinkagePercent) <= maxShrinkageLimit;
  const passesFastness = !hasFastness || Number(data.colorFastness) >= minColorFastnessLimit;

  return {
    totalPenaltyPoints,
    fourPointScore,
    passesScore,
    passesShrinkage,
    passesFastness,
    suggestedResult: passesScore && passesShrinkage && passesFastness ? 'Pass' : 'Fail',
  };
};

const QualityInspectionModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const isEdit = !!initialData;
  const { user, showToast } = useAuth();

  const [batches, setBatches] = useState([]);
  const [formData, setFormData] = useState({
    inspectionId: '',
    productionBatch: '',
    batchId: '',
    fabricName: '',
    fabricType: '',
    inspectionDate: new Date().toISOString().split('T')[0],
    inspectorName: user?.name || '',
    fabricLengthInspected: '',
    fabricWidthInches: 58,
    measuredGSM: '',
    tensileStrength: '',
    colorFastness: '',
    shrinkagePercent: '',
    warpDefects: 0,
    weftDefects: 0,
    stainDefects: 0,
    defects1Pt: 0,
    defects2Pt: 0,
    defects3Pt: 0,
    defects4Pt: 0,
    totalPenaltyPoints: 0,
    fourPointScore: 0,
    maxAllowedScore: 28,
    maxShrinkageLimit: 3.0,
    minColorFastnessLimit: 3.5,
    result: 'Pass',
    qualityRemarks: '',
  });

  // Track existing server-saved images separately from newly selected File objects
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchBatches = async () => {
    try {
      const res = await api.get('/production?limit=100');
      if (res.data?.data) {
        setBatches(res.data.data);
      }
    } catch (err) {
      console.warn('Could not load batches:', err.message);
    }
  };

  const fetchNextId = async () => {
    try {
      const res = await api.get('/quality-inspections/next-id');
      if (res.data?.nextId) {
        setFormData((prev) => ({ ...prev, inspectionId: res.data.nextId }));
      }
    } catch (err) {
      console.warn('Could not auto-generate inspection ID:', err.message);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchBatches();
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      const populated = {
        inspectionId: initialData.inspectionId || '',
        productionBatch: initialData.productionBatch?._id || initialData.productionBatch || '',
        batchId: initialData.batchId || '',
        fabricName: initialData.fabricName || '',
        fabricType: initialData.fabricType || '',
        inspectionDate: initialData.inspectionDate
          ? new Date(initialData.inspectionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        inspectorName: initialData.inspectorName || user?.name || '',
        fabricLengthInspected: initialData.fabricLengthInspected ?? '',
        fabricWidthInches: initialData.fabricWidthInches ?? 58,
        measuredGSM: initialData.measuredGSM ?? '',
        tensileStrength: initialData.tensileStrength ?? '',
        colorFastness: initialData.colorFastness ?? '',
        shrinkagePercent: initialData.shrinkagePercent ?? '',
        warpDefects: initialData.warpDefects ?? 0,
        weftDefects: initialData.weftDefects ?? 0,
        stainDefects: initialData.stainDefects ?? 0,
        defects1Pt: initialData.defects1Pt ?? 0,
        defects2Pt: initialData.defects2Pt ?? 0,
        defects3Pt: initialData.defects3Pt ?? 0,
        defects4Pt: initialData.defects4Pt ?? 0,
        totalPenaltyPoints: initialData.totalPenaltyPoints ?? 0,
        fourPointScore: initialData.fourPointScore ?? 0,
        maxAllowedScore: initialData.maxAllowedScore ?? 28,
        maxShrinkageLimit: initialData.maxShrinkageLimit ?? 3.0,
        minColorFastnessLimit: initialData.minColorFastnessLimit ?? 3.5,
        result: initialData.result || 'Pass',
        qualityRemarks: initialData.qualityRemarks || '',
      };
      setFormData(populated);
      setExistingImages(initialData.images || []);
      setNewImageFiles([]);
      setNewImagePreviews([]);
    } else {
      setFormData({
        inspectionId: '',
        productionBatch: '',
        batchId: '',
        fabricName: '',
        fabricType: '',
        inspectionDate: new Date().toISOString().split('T')[0],
        inspectorName: user?.name || '',
        fabricLengthInspected: '',
        fabricWidthInches: 58,
        measuredGSM: '',
        tensileStrength: '',
        colorFastness: '',
        shrinkagePercent: '',
        warpDefects: 0,
        weftDefects: 0,
        stainDefects: 0,
        defects1Pt: 0,
        defects2Pt: 0,
        defects3Pt: 0,
        defects4Pt: 0,
        totalPenaltyPoints: 0,
        fourPointScore: 0,
        maxAllowedScore: 28,
        maxShrinkageLimit: 3.0,
        minColorFastnessLimit: 3.5,
        result: 'Pass',
        qualityRemarks: '',
      });
      setExistingImages([]);
      setNewImageFiles([]);
      setNewImagePreviews([]);
      if (isOpen) fetchNextId();
    }
    setError('');
  }, [initialData, isOpen]);

  const handleBatchSelect = (batchObjId) => {
    const selected = batches.find((b) => b._id === batchObjId);
    if (selected) {
      // Parse numeric width from rollWidth string like "58 inches (148 cm)" if present
      const widthMatch = String(selected.rollWidth || '').match(/(\d+(\.\d+)?)/);
      const parsedWidth = widthMatch ? Number(widthMatch[1]) : 58;

      const updated = {
        ...formData,
        productionBatch: selected._id,
        batchId: selected.batchId,
        fabricName: selected.fabricName,
        fabricType: selected.fabricType,
        fabricWidthInches: parsedWidth >= 10 ? parsedWidth : 58,
      };
      const astm = computeASTM(updated);
      setFormData({
        ...updated,
        totalPenaltyPoints: astm.totalPenaltyPoints,
        fourPointScore: astm.fourPointScore,
        result: astm.suggestedResult,
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        productionBatch: '',
        batchId: '',
        fabricName: '',
        fabricType: '',
      }));
    }
  };

  const handleMetricChange = (field, rawVal) => {
    const updated = { ...formData, [field]: rawVal };
    const astm = computeASTM(updated);
    updated.totalPenaltyPoints = astm.totalPenaltyPoints;
    updated.fourPointScore = astm.fourPointScore;
    updated.result = astm.suggestedResult;
    setFormData(updated);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const totalCount = existingImages.length + newImageFiles.length + files.length;
    if (totalCount > 5) {
      setError('Maximum 5 manual inspection images allowed per audit record.');
      return;
    }

    setNewImageFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.productionBatch) {
      setError('Please select a production batch to inspect.');
      return;
    }
    if (!formData.inspectorName.trim()) {
      setError('Inspector name is required.');
      return;
    }
    if (!formData.fabricLengthInspected || Number(formData.fabricLengthInspected) <= 0) {
      setError('Inspected fabric length (meters) must be greater than 0.');
      return;
    }
    if (!formData.fabricWidthInches || Number(formData.fabricWidthInches) < 10) {
      setError('Fabric width (inches) must be at least 10 inches.');
      return;
    }
    if (!formData.measuredGSM || Number(formData.measuredGSM) < 10) {
      setError('Measured GSM must be at least 10.');
      return;
    }
    if (!formData.tensileStrength || Number(formData.tensileStrength) <= 0) {
      setError('Recorded tensile strength (Newtons) is required.');
      return;
    }
    if (formData.colorFastness === '' || Number(formData.colorFastness) < 1 || Number(formData.colorFastness) > 5) {
      setError('Color fastness grade must be between 1 and 5.');
      return;
    }
    if (formData.shrinkagePercent === '' || Number(formData.shrinkagePercent) < 0) {
      setError('Recorded shrinkage percentage is required.');
      return;
    }
    if (!formData.qualityRemarks.trim()) {
      setError('Please enter quality inspection remarks and observations.');
      return;
    }

    setLoading(true);
    try {
      const uploadFormData = new FormData();
      Object.keys(formData).forEach((key) => {
        uploadFormData.append(key, formData[key]);
      });

      uploadFormData.append('images', JSON.stringify(existingImages));
      newImageFiles.forEach((file) => {
        uploadFormData.append('images', file);
      });

      if (isEdit) {
        await api.put(`/quality-inspections/${initialData._id}`, uploadFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast(`Inspection ${formData.inspectionId} updated successfully.`, 'success');
      } else {
        await api.post('/quality-inspections', uploadFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast(`Inspection ${formData.inspectionId} recorded successfully.`, 'success');
      }

      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error saving inspection record.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const astmLive = computeASTM(formData);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Quality Inspection: ${initialData.inspectionId}` : 'New Fabric Quality Inspection (ASTM D5430)'}
      subtitle="Configurable ASTM 4-Point defect scoring, physical test measurements, and manual image documentation"
      maxWidth="820px"
    >
      {error && (
        <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '13px', marginBottom: '18px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Identification Row */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Inspection ID *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="form-control"
                value={formData.inspectionId}
                onChange={(e) => setFormData({ ...formData, inspectionId: e.target.value.toUpperCase() })}
                required
                style={{ fontFamily: 'monospace', fontWeight: '700' }}
              />
              {!isEdit && (
                <button
                  type="button"
                  onClick={fetchNextId}
                  className="btn btn-secondary btn-sm"
                  title="Generate Unique Inspection ID"
                >
                  <RotateCw size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="form-group" style={{ flex: 1.5 }}>
            <label className="form-label">Select Production / Batch ID *</label>
            <select
              className="form-select"
              value={formData.productionBatch}
              onChange={(e) => handleBatchSelect(e.target.value)}
              required
            >
              <option value="">-- Choose Loom Production Batch --</option>
              {batches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.batchId} - {b.fabricName} ({b.fabricType}, Nominal {b.fabricGSM} GSM)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Auto-filled Fabric Details Preview */}
        {formData.fabricName && (
          <div style={{ padding: '12px 16px', borderRadius: '10px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', marginBottom: '18px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <div style={{ fontSize: '13px' }}>
              <span style={{ color: '#64748b' }}>Fabric: </span>
              <strong style={{ color: '#1e1b4b' }}>{formData.fabricName}</strong>
            </div>
            <div style={{ fontSize: '13px' }}>
              <span style={{ color: '#64748b' }}>Type: </span>
              <strong style={{ color: '#6366f1' }}>{formData.fabricType}</strong>
            </div>
            <div style={{ fontSize: '13px' }}>
              <span style={{ color: '#64748b' }}>Batch: </span>
              <strong style={{ fontFamily: 'monospace' }}>{formData.batchId}</strong>
            </div>
          </div>
        )}

        {/* Basic Inspection Details */}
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
              placeholder="Enter inspector full name"
              value={formData.inspectorName}
              onChange={(e) => setFormData({ ...formData, inspectorName: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Length Inspected (Meters) *</label>
            <input
              type="number"
              className="form-control"
              min="1"
              placeholder="e.g. 120"
              value={formData.fabricLengthInspected}
              onChange={(e) => handleMetricChange('fabricLengthInspected', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fabric Width (Inches) *</label>
            <input
              type="number"
              className="form-control"
              min="10"
              value={formData.fabricWidthInches}
              onChange={(e) => handleMetricChange('fabricWidthInches', e.target.value)}
              required
            />
          </div>
        </div>

        {/* Recorded Lab / Physical Parameters */}
        <div style={{ marginTop: '4px', marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569', marginBottom: '10px' }}>
            Recorded Physical & Laboratory Measurements
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Measured GSM (g/m²) *</label>
              <input
                type="number"
                className="form-control"
                min="10"
                placeholder="e.g. 180"
                value={formData.measuredGSM}
                onChange={(e) => setFormData({ ...formData, measuredGSM: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tensile Strength (Newtons) *</label>
              <input
                type="number"
                className="form-control"
                min="1"
                placeholder="e.g. 340"
                value={formData.tensileStrength}
                onChange={(e) => setFormData({ ...formData, tensileStrength: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Color Fastness (1–5 Grade) *</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                className="form-control"
                placeholder="e.g. 4.5"
                value={formData.colorFastness}
                onChange={(e) => handleMetricChange('colorFastness', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dimensional Shrinkage (%) *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="form-control"
                placeholder="e.g. 1.5"
                value={formData.shrinkagePercent}
                onChange={(e) => handleMetricChange('shrinkagePercent', e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {/* ASTM D5430 4-Point Calculation Engine */}
        <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b' }}>
                ASTM D5430 4-Point Penalty Calculation (By Recorded Defect Length)
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                Formula: (Total Penalty Points × 3600) / (Length in Yards × Width in Inches)
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                Total Penalty: <strong>{astmLive.totalPenaltyPoints} pts</strong>
              </div>
              <div style={{ fontSize: '16px', fontWeight: '800', color: astmLive.passesScore ? '#059669' : '#dc2626' }}>
                {astmLive.fourPointScore} pts / 100 yd²
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label">1-Pt Defects (&le; 3&quot;)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.defects1Pt}
                onChange={(e) => handleMetricChange('defects1Pt', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label">2-Pt Defects (&gt; 3&quot;–6&quot;)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.defects2Pt}
                onChange={(e) => handleMetricChange('defects2Pt', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label">3-Pt Defects (&gt; 6&quot;–9&quot;)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.defects3Pt}
                onChange={(e) => handleMetricChange('defects3Pt', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label">4-Pt Defects (&gt; 9&quot; / Hole)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.defects4Pt}
                onChange={(e) => handleMetricChange('defects4Pt', e.target.value)}
              />
            </div>
          </div>

          {/* Defect Type Telemetry Breakdown */}
          <div className="form-row" style={{ marginTop: '6px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Warp Faults Count</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.warpDefects}
                onChange={(e) => setFormData({ ...formData, warpDefects: Number(e.target.value) || 0 })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Weft Faults Count</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.weftDefects}
                onChange={(e) => setFormData({ ...formData, weftDefects: Number(e.target.value) || 0 })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Stains / Oil Marks</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.stainDefects}
                onChange={(e) => setFormData({ ...formData, stainDefects: Number(e.target.value) || 0 })}
              />
            </div>
          </div>
        </div>

        {/* Configurable Acceptance Limits */}
        <div style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: '700', color: '#4338ca', marginBottom: '10px', textTransform: 'uppercase' }}>
            <Sliders size={14} />
            <span>Configurable Acceptance Limits</span>
          </div>

          <div className="form-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Max 4-Point Score (pts/100 yd²)</label>
              <input
                type="number"
                min="1"
                className="form-control"
                value={formData.maxAllowedScore}
                onChange={(e) => handleMetricChange('maxAllowedScore', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Max Shrinkage Limit (%)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="form-control"
                value={formData.maxShrinkageLimit}
                onChange={(e) => handleMetricChange('maxShrinkageLimit', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Min Color Fastness Grade</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                className="form-control"
                value={formData.minColorFastnessLimit}
                onChange={(e) => handleMetricChange('minColorFastnessLimit', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Inspection Result (Pass / Fail) */}
        <div className="form-group">
          <label className="form-label">
            Calculated Inspection Verdict (Based on Configured Acceptance Limits) *
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <label
              style={{
                flex: '1 1 220px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: '10px',
                border: formData.result === 'Pass' ? '2px solid #10b981' : '1px solid #e2e8f0',
                backgroundColor: formData.result === 'Pass' ? '#ecfdf5' : '#ffffff',
                color: formData.result === 'Pass' ? '#065f46' : '#64748b',
                cursor: 'pointer',
                fontWeight: '700',
              }}
            >
              <input
                type="radio"
                name="result"
                value="Pass"
                checked={formData.result === 'Pass'}
                onChange={() => setFormData({ ...formData, result: 'Pass' })}
                style={{ accentColor: '#10b981' }}
              />
              <CheckCircle2 size={18} color="#10b981" />
              <span>PASS (Meets Criteria)</span>
            </label>

            <label
              style={{
                flex: '1 1 220px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: '10px',
                border: formData.result === 'Fail' ? '2px solid #ef4444' : '1px solid #e2e8f0',
                backgroundColor: formData.result === 'Fail' ? '#fef2f2' : '#ffffff',
                color: formData.result === 'Fail' ? '#991b1b' : '#64748b',
                cursor: 'pointer',
                fontWeight: '700',
              }}
            >
              <input
                type="radio"
                name="result"
                value="Fail"
                checked={formData.result === 'Fail'}
                onChange={() => setFormData({ ...formData, result: 'Fail' })}
                style={{ accentColor: '#ef4444' }}
              />
              <XCircle size={18} color="#ef4444" />
              <span>FAIL (Exceeds Limits)</span>
            </label>
          </div>
        </div>

        {/* Quality Remarks */}
        <div className="form-group">
          <label className="form-label">Quality Remarks & Defect Analysis *</label>
          <textarea
            rows="3"
            className="form-control"
            placeholder="Document observed fabric defects, shade variation, and disposition..."
            value={formData.qualityRemarks}
            onChange={(e) => setFormData({ ...formData, qualityRemarks: e.target.value })}
            required
          />
        </div>

        {/* Manual Fabric Inspection Image Upload */}
        <div className="form-group">
          <label className="form-label">
            Manual Visual Inspection Photos (Stored as Evidence — Manual Review Only)
          </label>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              color: '#475569',
              backgroundColor: '#f1f5f9',
              padding: '8px 12px',
              borderRadius: '8px',
              marginBottom: '10px',
            }}
          >
            <Info size={15} color="#6366f1" style={{ flexShrink: 0 }} />
            <span>
              Uploaded images are archived for manual visual audit. Penalty points above must be recorded manually by the inspector.
            </span>
          </div>

          <div
            style={{
              border: '2px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '18px',
              textAlign: 'center',
              backgroundColor: '#f8fafc',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageSelect}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                cursor: 'pointer',
              }}
            />
            <Upload size={26} color="#6366f1" style={{ margin: '0 auto 6px', display: 'block' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
              Click or drag fabric inspection photos here
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
              PNG, JPG, WEBP, GIF accepted (max 5 photos, 10MB each)
            </div>
          </div>

          {(existingImages.length > 0 || newImagePreviews.length > 0) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
              {existingImages.map((imgSrc, i) => (
                <div
                  key={`existing-${i}`}
                  style={{
                    position: 'relative',
                    width: '74px',
                    height: '74px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt="Saved Inspection"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(i)}
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.65)',
                      color: '#ffffff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              {newImagePreviews.map((imgSrc, i) => (
                <div
                  key={`new-${i}`}
                  style={{
                    position: 'relative',
                    width: '74px',
                    height: '74px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '2px solid #6366f1',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt="New Inspection Upload"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.65)',
                      color: '#ffffff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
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
            <span>{loading ? 'Saving Inspection...' : isEdit ? 'Update Inspection' : 'Save Inspection Record'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default QualityInspectionModal;
