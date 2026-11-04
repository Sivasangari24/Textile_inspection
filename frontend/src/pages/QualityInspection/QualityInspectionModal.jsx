import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Upload,
  Image as ImageIcon,
  RotateCw,
  Save,
  CheckCircle2,
  XCircle,
  HelpCircle,
  X,
} from 'lucide-react';
import Modal from '../../components/Modal';
import api from '../../services/api';

const QualityInspectionModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const isEdit = !!initialData;

  const [batches, setBatches] = useState([]);
  const [formData, setFormData] = useState({
    inspectionId: '',
    productionBatch: '',
    batchId: '',
    fabricName: '',
    fabricType: '',
    inspectionDate: new Date().toISOString().split('T')[0],
    inspectorName: 'Elena Rostova',
    fabricLengthInspected: 100,
    measuredGSM: 180,
    tensileStrength: 350,
    colorFastness: 4.5,
    shrinkagePercent: 1.5,
    warpDefects: 1,
    weftDefects: 1,
    stainDefects: 0,
    fourPointScore: 10,
    result: 'Pass',
    qualityRemarks: '',
    images: [],
  });

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch production batches for dropdown selector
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

  // Fetch next suggested inspection ID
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
    fetchBatches();
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        inspectionId: initialData.inspectionId || '',
        productionBatch: initialData.productionBatch?._id || initialData.productionBatch || '',
        batchId: initialData.batchId || '',
        fabricName: initialData.fabricName || '',
        fabricType: initialData.fabricType || '',
        inspectionDate: initialData.inspectionDate
          ? new Date(initialData.inspectionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        inspectorName: initialData.inspectorName || 'Elena Rostova',
        fabricLengthInspected: initialData.fabricLengthInspected || 100,
        measuredGSM: initialData.measuredGSM || 180,
        tensileStrength: initialData.tensileStrength || 350,
        colorFastness: initialData.colorFastness || 4.5,
        shrinkagePercent: initialData.shrinkagePercent || 1.5,
        warpDefects: initialData.warpDefects || 0,
        weftDefects: initialData.weftDefects || 0,
        stainDefects: initialData.stainDefects || 0,
        fourPointScore: initialData.fourPointScore || 10,
        result: initialData.result || 'Pass',
        qualityRemarks: initialData.qualityRemarks || '',
        images: initialData.images || [],
      });
      setImagePreviews(initialData.images || []);
    } else {
      setFormData({
        inspectionId: '',
        productionBatch: '',
        batchId: '',
        fabricName: '',
        fabricType: '',
        inspectionDate: new Date().toISOString().split('T')[0],
        inspectorName: 'Elena Rostova',
        fabricLengthInspected: 100,
        measuredGSM: 180,
        tensileStrength: 350,
        colorFastness: 4.5,
        shrinkagePercent: 1.5,
        warpDefects: 1,
        weftDefects: 1,
        stainDefects: 0,
        fourPointScore: 10,
        result: 'Pass',
        qualityRemarks: 'Fabric meets ASTM D5430 standards. Tensile strength and color fastness within acceptable tolerances.',
        images: [],
      });
      setImageFiles([]);
      setImagePreviews([]);
      fetchNextId();
    }
    setError('');
  }, [initialData, isOpen]);

  // When a production batch is chosen, auto-populate fabric details
  const handleBatchSelect = (batchObjId) => {
    const selected = batches.find((b) => b._id === batchObjId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        productionBatch: selected._id,
        batchId: selected.batchId,
        fabricName: selected.fabricName,
        fabricType: selected.fabricType,
        measuredGSM: selected.fabricGSM || prev.measuredGSM,
      }));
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

  // Recalculate 4-point score and recommendation when defects change
  const handleDefectChange = (field, val) => {
    const num = Math.max(0, Number(val) || 0);
    const updated = { ...formData, [field]: num };

    // Standard 4-point formula approximation:
    // Penalty points per 100 sq yds
    const length = Number(updated.fabricLengthInspected) || 100;
    const totalDefectPoints = (updated.warpDefects * 2) + (updated.weftDefects * 2) + (updated.stainDefects * 3);
    const score = Math.round((totalDefectPoints * 100) / length);

    updated.fourPointScore = score;
    // Pass if score <= 28 and shrinkage <= 3.5%
    if (score > 28 || updated.shrinkagePercent > 3.5 || updated.colorFastness < 3.0) {
      updated.result = 'Fail';
    } else {
      updated.result = 'Pass';
    }

    setFormData(updated);
  };

  // Handle image upload selection
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles((prev) => [...prev, ...files]);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImagePreview = (index) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.productionBatch) {
      setError('Please select a production batch to inspect.');
      return;
    }
    if (!formData.inspectorName.trim()) {
      setError('Inspector name is required');
      return;
    }

    setLoading(true);
    try {
      const uploadFormData = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key !== 'images') {
          uploadFormData.append(key, formData[key]);
        }
      });

      // Append files
      imageFiles.forEach((file) => {
        uploadFormData.append('images', file);
      });

      // If no new files uploaded but we have base64 or previous image strings
      if (imageFiles.length === 0 && imagePreviews.length > 0) {
        uploadFormData.append('images', JSON.stringify(imagePreviews));
      }

      if (isEdit) {
        await api.put(`/quality-inspections/${initialData._id}`, uploadFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/quality-inspections', uploadFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving inspection record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Quality Inspection: ${initialData.inspectionId}` : 'New Fabric Quality Inspection (ASTM 4-Point)'}
      subtitle="Verify fabric GSM, tensile strength, shrinkage, weaving faults, and calculate Pass/Fail grade"
      maxWidth="780px"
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

          {/* Select Production Batch */}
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
                  {b.batchId} - {b.fabricName} ({b.fabricType})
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

        {/* Inspection Date, Inspector Name, Fabric Length, Measured GSM */}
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
            <label className="form-label">Inspected Length (Meters) *</label>
            <input
              type="number"
              className="form-control"
              min="1"
              value={formData.fabricLengthInspected}
              onChange={(e) => handleDefectChange('fabricLengthInspected', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Measured GSM (g/m²) *</label>
            <input
              type="number"
              className="form-control"
              min="10"
              value={formData.measuredGSM}
              onChange={(e) => setFormData({ ...formData, measuredGSM: Number(e.target.value) })}
              required
            />
          </div>
        </div>

        {/* Quality Physical & Chemical Parameters */}
        <div style={{ marginTop: '8px', marginBottom: '8px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569', marginBottom: '12px' }}>
            🔬 Quality Physical & Chemical Parameters
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tensile Strength (Newtons)</label>
              <input
                type="number"
                className="form-control"
                value={formData.tensileStrength}
                onChange={(e) => setFormData({ ...formData, tensileStrength: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Color Fastness (1 to 5 Grade)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                className="form-control"
                value={formData.colorFastness}
                onChange={(e) => handleDefectChange('colorFastness', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Shrinkage (%) Max 3.0%</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="form-control"
                value={formData.shrinkagePercent}
                onChange={(e) => handleDefectChange('shrinkagePercent', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Defect Point Scoring (ASTM D5430) */}
        <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b' }}>
              ASTM 4-Point Defect Count per Sample
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>4-Point Score:</span>
              <strong style={{ fontSize: '16px', color: formData.fourPointScore > 28 ? '#ef4444' : '#059669' }}>
                {formData.fourPointScore} pts / 100 sq yds
              </strong>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Warp Defects (Ends/Slubs)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.warpDefects}
                onChange={(e) => handleDefectChange('warpDefects', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Weft Defects (Picks/Bars)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.weftDefects}
                onChange={(e) => handleDefectChange('weftDefects', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Stains / Oil Marks</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={formData.stainDefects}
                onChange={(e) => handleDefectChange('stainDefects', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Inspection Result (Pass / Fail) */}
        <div className="form-row" style={{ alignItems: 'center', marginBottom: '18px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Official Inspection Verdict *</label>
            <div style={{ display: 'flex', gap: '14px' }}>
              <label
                style={{
                  flex: 1,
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
                <span>PASS (Approved for Dispatch)</span>
              </label>

              <label
                style={{
                  flex: 1,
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
                <span>FAIL (Rejected / Rework)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Quality Remarks */}
        <div className="form-group">
          <label className="form-label">Quality Remarks & Defect Analysis *</label>
          <textarea
            rows="3"
            className="form-control"
            placeholder="Document observed fabric flaws, weave uniformity, shade consistency, and corrective recommendations..."
            value={formData.qualityRemarks}
            onChange={(e) => setFormData({ ...formData, qualityRemarks: e.target.value })}
            required
          />
        </div>

        {/* Fabric Inspection Image Upload */}
        <div className="form-group">
          <label className="form-label">Upload Fabric Inspection Images / Micrographs</label>
          <div
            style={{
              border: '2px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '20px',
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
            <Upload size={28} color="#6366f1" style={{ margin: '0 auto 8px', display: 'block' }} />
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
              Click or drag defect images here
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
              PNG, JPG, WEBP accepted (max 5 photos)
            </div>
          </div>

          {/* Previews */}
          {imagePreviews.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
              {imagePreviews.map((imgSrc, i) => (
                <div
                  key={i}
                  style={{
                    position: 'relative',
                    width: '70px',
                    height: '70px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt="Inspection Preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeImagePreview(i)}
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.6)',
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

        {/* Modal Actions */}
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

