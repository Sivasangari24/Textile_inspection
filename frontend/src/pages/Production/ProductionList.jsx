import React, { useState, useEffect } from 'react';
import {
  Factory,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  ShieldCheck,
  CheckCircle,
  FileSpreadsheet,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import ProductionModal from './ProductionModal';
import Modal from '../../components/Modal';

const FABRIC_TYPES = [
  'All Types',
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
];

const STATUS_FILTERS = ['All Statuses', 'Planned', 'In Production', 'Completed', 'Under Inspection', 'Dispatched'];

const ProductionList = () => {
  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFabricType, setSelectedFabricType] = useState('All Types');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchProductions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedFabricType !== 'All Types') params.fabricType = selectedFabricType;
      if (selectedStatus !== 'All Statuses') params.status = selectedStatus;

      const res = await api.get('/production', { params });
      if (res.data?.success) {
        setProductions(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch production records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchProductions();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [search, selectedFabricType, selectedStatus]);

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setActionLoading(true);
    try {
      await api.delete(`/production/${deleteCandidate._id}`);
      setDeleteCandidate(null);
      fetchProductions();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting production record.');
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
            Textile Production Batches
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            Manage fabric weaving, loom roll specifications, yarn batches, and manufacturing stages.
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
          <span>New Production Batch</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        {/* Search Input */}
        <div className="search-input-group">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search by Batch ID, fabric or color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Dropdown Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={selectedFabricType}
            onChange={(e) => setSelectedFabricType(e.target.value)}
          >
            {FABRIC_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Production Batches Table Card */}
      <div className="qms-card">
        <div className="table-responsive">
          <table className="qms-table">
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Fabric Details</th>
                <th>Yarn Composition</th>
                <th>Production Date</th>
                <th>Quantity</th>
                <th>GSM & Roll Size</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Loading production records...
                  </td>
                </tr>
              ) : productions.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
                    <Factory size={40} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
                    <div style={{ fontWeight: '600', fontSize: '15px' }}>No production batches found</div>
                    <div style={{ fontSize: '12px', marginTop: '4px' }}>
                      {search || selectedFabricType !== 'All Types' || selectedStatus !== 'All Statuses'
                        ? 'Try clearing your filters or search terms.'
                        : 'Click "New Production Batch" to register your first fabric batch.'}
                    </div>
                  </td>
                </tr>
              ) : (
                productions.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: '#1e1b4b', fontFamily: 'monospace', fontSize: '14px' }}>
                        {p.batchId}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        {p.loomMachineNo || 'Loom-01'}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: '600', color: '#0f172a' }}>{p.fabricName}</div>
                      <div style={{ fontSize: '12px', color: '#4f46e5', fontWeight: '500' }}>
                        {p.fabricType}
                      </div>
                    </td>

                    <td style={{ maxWidth: '200px' }}>
                      <div style={{ fontSize: '13px', color: '#334155', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={p.yarnDetails}>
                        {p.yarnDetails}
                      </div>
                      {p.yarnLotNumber && (
                        <div style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                          Lot: {p.yarnLotNumber}
                        </div>
                      )}
                    </td>

                    <td style={{ color: '#475569', fontSize: '13px' }}>
                      {new Date(p.productionDate).toLocaleDateString()}
                    </td>

                    <td>
                      <div style={{ fontWeight: '700', color: '#0f172a' }}>
                        {p.quantityProduced.toLocaleString()} m
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: '600', color: '#1e293b' }}>{p.fabricGSM} g/m²</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{p.rollWidth} • {p.color}</div>
                    </td>

                    <td>
                      <span className={`badge badge-${p.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {p.status}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          onClick={() => setViewingItem(p)}
                          className="btn-icon"
                          title="View Batch Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => {
                            setEditingItem(p);
                            setIsModalOpen(true);
                          }}
                          className="btn-icon"
                          title="Edit Production Batch"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteCandidate(p)}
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

      {/* Production Form Modal */}
      <ProductionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchProductions}
        initialData={editingItem}
      />

      {/* View Batch Details Modal */}
      <Modal
        isOpen={!!viewingItem}
        onClose={() => setViewingItem(null)}
        title={`Production Batch: ${viewingItem?.batchId}`}
        subtitle="Comprehensive roll specifications and manufacturing metadata"
        maxWidth="600px"
      >
        {viewingItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Fabric Name</span>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>{viewingItem.fabricName}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Fabric Type</span>
                <div style={{ fontSize: '15px', fontWeight: '600', color: '#4f46e5' }}>{viewingItem.fabricType}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Weight (GSM)</span>
                <div style={{ fontSize: '15px', fontWeight: '700' }}>{viewingItem.fabricGSM} g/m²</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Quantity Produced</span>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#047857' }}>{viewingItem.quantityProduced} Meters</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Color Shade</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{viewingItem.color}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Roll Width</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{viewingItem.rollWidth}</div>
              </div>
            </div>

            <div>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Yarn Material Composition:</span>
              <p style={{ fontSize: '13px', color: '#0f172a', backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '8px', marginTop: '4px' }}>
                {viewingItem.yarnDetails} {viewingItem.yarnLotNumber ? `(Lot: ${viewingItem.yarnLotNumber})` : ''}
              </p>
            </div>

            {viewingItem.remarks && (
              <div>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Production Remarks:</span>
                <p style={{ fontSize: '13px', color: '#334155', backgroundColor: '#fffbeb', padding: '10px', borderRadius: '8px', marginTop: '4px', border: '1px solid #fef3c7' }}>
                  {viewingItem.remarks}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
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
              Are you sure you want to permanently delete production batch <strong>{deleteCandidate?.batchId}</strong> ({deleteCandidate?.fabricName})?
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
              {actionLoading ? 'Deleting...' : 'Delete Batch'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProductionList;

