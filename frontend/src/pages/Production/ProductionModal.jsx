import React, { useState, useEffect } from 'react';
import { Save, RotateCw } from 'lucide-react';
import Modal from '../../components/Modal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const FABRIC_TYPES = [
  'Cotton Twill',
  'Denim',
  'Cotton Poplin',
  'Polyester Blend',
  'Single Jersey Knit',
  'Mulberry Silk',
  'Pure Linen',
  'Jacquard Weave',
  'Canvas',
  'Viscose Rayon',
  'Other',
];

const STATUS_OPTIONS = [
  'Planned',
  'In Production',
  'Completed',
  'Under Inspection',
  'Dispatched',
];

const ProductionModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const isEdit = !!initialData;
  const { user, showToast } = useAuth();

  const [formData, setFormData] = useState({
    batchId: '',
    fabricName: '',
    fabricType: 'Cotton Twill',
    yarnDetails: '',
    yarnLotNumber: '',
    productionDate: new Date().toISOString().split('T')[0],
    quantityProduced: '',
    fabricGSM: '',
    color: '',
    rollWidth: '',
    status: 'Completed',
    loomMachineNo: '',
    productionSupervisor: user?.name || '',
    remarks: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchNextId = async () => {
    try {
      const res = await api.get('/production/next-id');
      if (res.data?.nextId) {
        setFormData((prev) => ({ ...prev, batchId: res.data.nextId }));
      }
    } catch (err) {
      console.warn('Could not auto-generate batch ID:', err.message);
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        batchId: initialData.batchId || '',
        fabricName: initialData.fabricName || '',
        fabricType: initialData.fabricType || 'Cotton Twill',
        yarnDetails: initialData.yarnDetails || '',
        yarnLotNumber: initialData.yarnLotNumber || '',
        productionDate: initialData.productionDate
          ? new Date(initialData.productionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        quantityProduced: initialData.quantityProduced ?? '',
        fabricGSM: initialData.fabricGSM ?? '',
        color: initialData.color || '',
        rollWidth: initialData.rollWidth || '',
        status: initialData.status || 'Completed',
        loomMachineNo: initialData.loomMachineNo || '',
        productionSupervisor: initialData.productionSupervisor || user?.name || '',
        remarks: initialData.remarks || '',
      });
    } else {
      setFormData({
        batchId: '',
        fabricName: '',
        fabricType: 'Cotton Twill',
        yarnDetails: '',
        yarnLotNumber: '',
        productionDate: new Date().toISOString().split('T')[0],
        quantityProduced: '',
        fabricGSM: '',
        color: '',
        rollWidth: '',
        status: 'Completed',
        loomMachineNo: '',
        productionSupervisor: user?.name || '',
        remarks: '',
      });
      if (isOpen) fetchNextId();
    }
    setError('');
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fabricName.trim()) {
      setError('Fabric name is required.');
      return;
    }
    if (!formData.yarnDetails.trim()) {
      setError('Yarn material details are required.');
      return;
    }
    if (!formData.quantityProduced || Number(formData.quantityProduced) <= 0) {
      setError('Quantity produced (meters) must be greater than 0.');
      return;
    }
    if (!formData.fabricGSM || Number(formData.fabricGSM) < 20 || Number(formData.fabricGSM) > 1000) {
      setError('Fabric weight (GSM) must be between 20 and 1000.');
      return;
    }
    if (!formData.color.trim()) {
      setError('Fabric colour is required.');
      return;
    }
    if (!formData.rollWidth.trim()) {
      setError('Roll width / size details are required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        quantityProduced: Number(formData.quantityProduced),
        fabricGSM: Number(formData.fabricGSM),
      };

      if (isEdit) {
        await api.put(`/production/${initialData._id}`, payload);
        showToast(`Production batch ${formData.batchId} updated.`, 'success');
      } else {
        await api.post('/production', payload);
        showToast(`Production batch ${formData.batchId} created.`, 'success');
      }
      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error saving production batch record.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Production Batch: ${initialData.batchId}` : 'New Textile Production Batch'}
      subtitle="Record fabric weaving, yarn composition, roll specifications and loom metrics"
      maxWidth="720px"
    >
      {error && (
        <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '13px', marginBottom: '18px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Production / Batch ID *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="BATCH-2026-0001"
                value={formData.batchId}
                onChange={(e) => setFormData({ ...formData, batchId: e.target.value.toUpperCase() })}
                required
                style={{ fontFamily: 'monospace', fontWeight: '700' }}
              />
              {!isEdit && (
                <button
                  type="button"
                  onClick={fetchNextId}
                  className="btn btn-secondary btn-sm"
                  title="Generate Unique Batch ID"
                >
                  <RotateCw size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Fabric Type *</label>
            <select
              className="form-select"
              value={formData.fabricType}
              onChange={(e) => setFormData({ ...formData, fabricType: e.target.value })}
              required
            >
              {FABRIC_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Fabric Name / Trade Title *</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Premium 14oz Right-Hand Denim Twill"
            value={formData.fabricName}
            onChange={(e) => setFormData({ ...formData, fabricName: e.target.value })}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label className="form-label">Yarn Material & Composition Details *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 40s Compact Ring-Spun 100% Giza Cotton"
              value={formData.yarnDetails}
              onChange={(e) => setFormData({ ...formData, yarnDetails: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Lot / Batch Ref</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. LOT-GZ-8821"
              value={formData.yarnLotNumber}
              onChange={(e) => setFormData({ ...formData, yarnLotNumber: e.target.value })}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Quantity Produced (Meters) *</label>
            <input
              type="number"
              className="form-control"
              min="1"
              placeholder="e.g. 2500"
              value={formData.quantityProduced}
              onChange={(e) => setFormData({ ...formData, quantityProduced: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fabric Weight (GSM: g/m²) *</label>
            <input
              type="number"
              className="form-control"
              min="20"
              max="1000"
              placeholder="e.g. 180"
              value={formData.fabricGSM}
              onChange={(e) => setFormData({ ...formData, fabricGSM: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fabric Colour *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Classic Navy Blue"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Roll Width / Size *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 58 inches (148 cm)"
              value={formData.rollWidth}
              onChange={(e) => setFormData({ ...formData, rollWidth: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Production Date *</label>
            <input
              type="date"
              className="form-control"
              value={formData.productionDate}
              onChange={(e) => setFormData({ ...formData, productionDate: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Loom / Machine No</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Air-Jet Loom #04"
              value={formData.loomMachineNo}
              onChange={(e) => setFormData({ ...formData, loomMachineNo: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Production Status *</label>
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

          <div className="form-group">
            <label className="form-label">Production Supervisor</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. David Chen"
              value={formData.productionSupervisor}
              onChange={(e) => setFormData({ ...formData, productionSupervisor: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Production & Finish Remarks</label>
          <textarea
            rows="2"
            className="form-control"
            placeholder="Finishing specifications, selvedge requirements, client order number, etc."
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
          />
        </div>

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
            <span>{loading ? 'Saving Record...' : isEdit ? 'Update Batch' : 'Create Production Batch'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProductionModal;
