import React, { useState, useEffect } from 'react';
import {
  Layers,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import YarnInspectionModal from './YarnInspectionModal';
import Modal from '../../components/Modal';

const YARN_TYPES = [
  'All Types',
  'Ring Spun Combed',
  'Ring Spun Carded',
  'Open-End Rotor',
  'Vortex / Air Jet',
  'Filament Yarn',
  'Texturized Yarn',
  'Slub Yarn',
];

const STATUS_FILTERS = ['All Statuses', 'Approved', 'Rejected', 'Pending'];

const YarnInspectionList = () => {
  const [yarnRecords, setYarnRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [typeFilter, setTypeFilter] = useState('All Types');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchYarnRecords = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (statusFilter !== 'All Statuses') params.status = statusFilter;
      if (typeFilter !== 'All Types') params.yarnType = typeFilter;

      const res = await api.get('/yarn-inspections', { params });
      if (res.data?.success) {
        setYarnRecords(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load yarn inspections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchYarnRecords();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter, typeFilter]);

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setActionLoading(true);
    try {
      await api.delete(`/yarn-inspections/${deleteCandidate._id}`);
      setDeleteCandidate(null);
      fetchYarnRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting yarn record.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
            Yarn Quality Inspection
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            Pre-production raw yarn auditing, fiber tenacity (RKM), uniformity CV% and spinning mill lot approvals.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
          className="btn btn-primary"
        >
          <Plus size={18} />
          <span>New Yarn Inspection</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-input-group">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search by Yarn ID, material, lot or supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {YARN_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Yarn Records Table Card */}
      <div className="qms-card">
        <div className="table-responsive">
          <table className="qms-table">
            <thead>
              <tr>
                <th>Yarn ID</th>
                <th>Material & Count</th>
                <th>Spinning Type</th>
                <th>Lot / Batch</th>
                <th>Supplier</th>
                <th>Strength & Uniformity</th>
                <th>Status</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Loading yarn inspection records...
                  </td>
                </tr>
              ) : yarnRecords.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
                    <Layers size={40} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
                    <div style={{ fontWeight: '600', fontSize: '15px' }}>No yarn inspection records found</div>
                    <div style={{ fontSize: '12px', marginTop: '4px' }}>
                      Click "New Yarn Inspection" to test incoming yarn lots before warping & weaving.
                    </div>
                  </td>
                </tr>
              ) : (
                yarnRecords.map((y) => (
                  <tr key={y._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: '#1e1b4b', fontFamily: 'monospace', fontSize: '13px' }}>
                        {y.yarnInspectionId}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: '600', color: '#0f172a' }}>{y.yarnMaterial}</div>
                      <div style={{ fontSize: '11px', color: '#4f46e5', fontWeight: '500' }}>
                        {y.yarnCount} • {y.yarnColor}
                      </div>
                    </td>

                    <td style={{ fontSize: '13px', color: '#334155' }}>
                      {y.yarnType}
                    </td>

                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', backgroundColor: '#f1f5f9', padding: '3px 8px', borderRadius: '4px', fontWeight: '600' }}>
                        {y.lotNumber}
                      </span>
                    </td>

                    <td>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>{y.supplierName}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{y.supplierDetails || 'Approved Mill'}</div>
                    </td>

                    <td>
                      <div style={{ fontWeight: '700', color: y.yarnStrength >= 16 ? '#059669' : '#dc2626' }}>
                        {y.yarnStrength} cN/tex
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        {y.yarnUniformity}% CVm • H:{y.hairinessIndex}
                      </div>
                    </td>

                    <td>
                      <span className={`badge badge-${y.status.toLowerCase()}`}>
                        {y.status === 'Approved' ? '✓ Approved' : y.status === 'Rejected' ? '✕ Rejected' : '⧖ Pending'}
                      </span>
                    </td>

                    <td style={{ fontSize: '12px', color: '#64748b' }}>
                      {new Date(y.inspectionDate).toLocaleDateString()}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          onClick={() => setViewingItem(y)}
                          className="btn-icon"
                          title="View Yarn Report"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => {
                            setEditingItem(y);
                            setIsModalOpen(true);
                          }}
                          className="btn-icon"
                          title="Edit Yarn Record"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteCandidate(y)}
                          className="btn-icon"
                          style={{ color: '#ef4444' }}
                          title="Delete Record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <YarnInspectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchYarnRecords}
        initialData={editingItem}
      />

      {/* View Yarn Details Modal */}
      <Modal
        isOpen={!!viewingItem}
        onClose={() => setViewingItem(null)}
        title={`Yarn Quality Audit: ${viewingItem?.yarnInspectionId}`}
        subtitle="Pre-production yarn tenacity, count, hairiness and laboratory observations"
        maxWidth="620px"
      >
        {viewingItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Yarn Material</span>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>{viewingItem.yarnMaterial}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Yarn Count</span>
                <div style={{ fontSize: '15px', fontWeight: '600', color: '#4f46e5' }}>{viewingItem.yarnCount}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Supplier</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{viewingItem.supplierName}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Lot / Batch No</span>
                <div style={{ fontSize: '14px', fontWeight: '700', fontFamily: 'monospace' }}>{viewingItem.lotNumber}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Strength (RKM)</span>
                <div style={{ fontSize: '15px', fontWeight: '800', color: viewingItem.yarnStrength >= 16 ? '#059669' : '#dc2626' }}>
                  {viewingItem.yarnStrength} cN/tex
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Uniformity CVm%</span>
                <div style={{ fontSize: '15px', fontWeight: '800' }}>{viewingItem.yarnUniformity}%</div>
              </div>
            </div>

            <div>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Defects & Laboratory Observations:</span>
              <p style={{ fontSize: '13px', color: '#0f172a', backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '8px', marginTop: '4px' }}>
                {viewingItem.defectsObservations || 'None noted.'}
              </p>
            </div>

            {viewingItem.inspectorRemarks && (
              <div>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Inspector Remarks:</span>
                <p style={{ fontSize: '13px', color: '#334155', backgroundColor: '#fffbeb', padding: '10px', borderRadius: '8px', marginTop: '4px', border: '1px solid #fef3c7' }}>
                  {viewingItem.inspectorRemarks}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                Audited by <strong>{viewingItem.inspectorName}</strong> on {new Date(viewingItem.inspectionDate).toLocaleDateString()}
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setViewingItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        title="Confirm Record Deletion"
        subtitle="This action cannot be undone"
        maxWidth="460px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: '#b91c1c' }}>
            <AlertCircle size={32} />
            <div style={{ fontSize: '14px', color: '#334155', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete yarn inspection record <strong>{deleteCandidate?.yarnInspectionId}</strong> (Lot: {deleteCandidate?.lotNumber})?
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDeleteCandidate(null)}
              disabled={actionLoading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeleteConfirm}
              disabled={actionLoading}
            >
              {actionLoading ? 'Deleting...' : 'Delete Record'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default YarnInspectionList;

